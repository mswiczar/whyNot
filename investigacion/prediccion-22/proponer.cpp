// Criterios y cortes fijos en PLAN.md. Nunca se consulta el resultado actual
// de evaluación. El único primo usado como entrada en cada bloque es anterior.
#include "comunes.hpp"
#include <algorithm>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <tuple>
#include <unordered_map>

using namespace std;

struct Resto {
    int peso, formas[3], coef[6];
    Entero clave;
    unsigned mascara = 0;
    vector<int> letras, vecinos;
};
array<Resto, ANCHO> tabla{};
array<vector<int>, ANCHO> cambios{};

int columnas(int r) {
    return (r%10!=0) + (r/10%10!=0) + (r/100!=0);
}
int distancia_digitos(int r, int t) {
    int d = 0;
    for (int i = 0; i < 3; ++i, r /= 10, t /= 10)
        if (r%10 != t%10) d += (r%10!=0) + (t%10!=0);
    return d;
}

void cargar() {
    ifstream f("geometria.csv");
    string linea;
    getline(f, linea);
    for (int r = 0; r < ANCHO; ++r) {
        getline(f, linea);
        replace(linea.begin(), linea.end(), ',', ' ');
        istringstream s(linea);
        Resto &g = tabla[r];
        int indice;
        s >> indice >> g.peso;
        for (int &x : g.formas) s >> x;
        for (int &x : g.coef) s >> x;
        s >> g.clave;
        assert(s && indice == r && g.peso == columnas(r));
        for (int v : {r%10, 10*(r/10%10), 100*(r/100)}) if (v) {
            const int i = v < 10 ? v-1 : (v < 100 ? 8+v/10 : 17+v/100);
            g.mascara |= 1u << i;
            g.letras.push_back(v);
        }
        assert(__builtin_popcount(g.mascara) == g.peso);
    }
    // Para cada par de restos, contrastar en coordenadas y en cifras.
    for (int r = 0; r < ANCHO; ++r)
        for (int t = 0; t < ANCHO; ++t) {
            int d = __builtin_popcount(tabla[r].mascara ^ tabla[t].mascara);
            assert(d == distancia_digitos(r,t));
            if (columnas(r)==columnas(t) && distancia_digitos(r,t)==2)
                cambios[r].push_back(t);
            if (tabla[r].peso == tabla[t].peso && d == 2)
                tabla[r].vecinos.push_back(t);
        }
}

// 120 P(q) módulo n. Tras quitar 2, 3 y 5 el 120 es invertible.
Entero caminos_mod(Entero n, Entero longitud, const Resto &g) {
    constexpr unsigned factor[] = {120,120,60,20,5,1};
    Entero producto = 1;
    Ancho suma = 0;
    for (int j = 0; j <= 5; ++j) {
        suma += Ancho(producto) * factor[j] * g.coef[j];
        if (j < 5) producto = Ancho(producto) * (longitud-j) % n;
    }
    return suma % n;
}

struct Frecuencia {
    Entero total = 0, primos = 0;
    void observar(bool p) { ++total; primos += p; }
    double suavizada(double prior) const { return (primos + 200*prior)/(total + 200); }
};

using Variables = array<int,9>;
struct Modelo {
    Frecuencia general;
    array<unordered_map<int,Frecuencia>,9> marginal;
    array<Frecuencia,401> por_letra{};
    void aprender(const Variables &v, const Resto &r, bool p) {
        general.observar(p);
        for (unsigned i=0; i<v.size(); ++i) marginal[i][v[i]].observar(p);
        for (int a:r.letras) por_letra[a].observar(p);
    }
    pair<double,double> puntuar(const Variables &v, const vector<int> &letras) const {
        double prior = double(general.primos)/general.total;
        auto tasa = [&](int i) {
            auto p = marginal[i].find(v[i]);
            return p == marginal[i].end() ? prior : p->second.suavizada(prior);
        };
        double simple = tasa(0) + tasa(1);
        double ocupacion = 0;
        for (int a:letras) ocupacion += por_letra[a].suavizada(prior);
        double amplio = simple + ocupacion/letras.size();
        for (int i=2; i<9; ++i) amplio += tasa(i);
        return {simple/2, amplio/10};
    }
};

Variables rasgos(int r, Entero q, Entero previo, const unsigned char *pasa) {
    auto &g = tabla[r];
    auto &h = tabla[previo%400];
    int subida = int(q - previo/400);
    int distancia = subida + __builtin_popcount(g.mascara ^ h.mascara);
    int forma = int(bool(g.mascara & 0x3fe00u)) + 2*int(bool(g.mascara & 0x1c0000u));
    int vecinos = 0;
    for (int t:g.vecinos) vecinos += pasa[t]!=0;
    return {r,int(400*q+r-previo),forma,g.formas[0],g.formas[1],g.formas[2],
            distancia,subida+g.peso-h.peso,vecinos};
}

// Control literal. Los tres contadores son funciones del resto ya tabuladas.
// Una sustitución también puede intercambiar una decena por una centena.
// La tabla de cambios cuenta por separado los dígitos que entran y salen.
Variables traduccion(int r, Entero q, Entero previo, const unsigned char *pasa) {
    int ant = previo%400;
    int dif = int(q-previo/400);
    int forma = (r/10%10!=0) + 2*(r>=100);
    int vecinos = 0;
    for (int t:cambios[r]) vecinos += pasa[t]!=0;
    const auto &m = tabla[r].formas;
    return {r,int(400*q+r-previo),forma,m[0],m[1],m[2],
            dif+distancia_digitos(r,ant),dif+columnas(r)-columnas(ant),vecinos};
}

struct Pronostico {
    array<int,6> elegidos = {-1,-1,-1,-1,-1,-1};
    array<int,4> cantidad{};
    double maximo[2] = {-1,-1};
    void agregar(int metodo, int r) {
        ++cantidad[metodo];
        if (elegidos[metodo]<0) elegidos[metodo]=r;
    }
    void preferir(int i, int r, double p) {
        if (p>maximo[i]) { maximo[i]=p; elegidos[4+i]=r; }
    }
};

Pronostico bloque(Entero q, Entero previo, const unsigned char *pasaron,
                  Modelo &modelo, const unsigned char *etiquetas_entrenamiento) {
    Pronostico pron;
    assert(previo<400*q);
    for (int r=1; r<400; r+=2) {
        if (!pasaron[r]) continue;
        pron.agregar(0,r);
        if (pasaron[r]==2) pron.agregar(3,r);
        const auto &g = tabla[r];
        Entero n = 400*q + r;
        Entero l = q + g.peso;
        auto descarta = [&](Entero v) {
            Entero factor = gcd(n,v);
            return factor>1 && factor<n;
        };
        bool fuera = descarta(l);
        assert(fuera == descarta(400*columnas(r)-r));
        if (fuera) continue;
        pron.agregar(1,r);
        Entero pc = caminos_mod(n,l,g);
        assert(gcd(n,pc)==gcd(n,g.clave));
        if (descarta(pc)) continue;
        pron.agregar(2,r);
        Variables v = rasgos(r,q,previo,pasaron);
        assert(v==traduccion(r,q,previo,pasaron));
        // Los valores de las letras presentes se obtienen también del resto.
        vector<int> cifras;
        for (int m : {1,10,100}) if ((r/m)%10) cifras.push_back((r/m)%10*m);
        assert(cifras==g.letras);
        if (etiquetas_entrenamiento) {
            modelo.aprender(v,g,etiquetas_entrenamiento[r]==2);
        } else {
            auto scores = modelo.puntuar(v,g.letras);
            pron.preferir(0,r,scores.first);
            pron.preferir(1,r,scores.second);
        }
    }
    return pron;
}

int main() {
#ifdef NDEBUG
#error Se requieren las comprobaciones activas.
#endif
    cargar();
    Modelo modelo;
    {
        Entero n=400*ENTRENAMIENTO;
        auto pasa=criba(n,ANCHO*BLOQUES,1091);
        auto verdad_antes=verdad(n,ANCHO*BLOQUES);
        Entero previo=anterior(n);
        for (int i=0;i<BLOQUES;++i) {
            int j=i*ANCHO;
            bloque(ENTRENAMIENTO+i,previo,&pasa[j],modelo,&verdad_antes[j]);
            for (int r=399; r>=0; --r) if (verdad_antes[j+r]==2) {
                previo=n+j+r;
                break;
            }
        }
    }
    cout<<"Entrenamiento, candidatos "<<modelo.general.total<<", primos "<<modelo.general.primos<<endl;
    ofstream out("propuestas.csv");
    out<<"zona,q,previo";
    for (const auto &r:REGLAS) out<<","<<r;
    out<<",candidatos97,candidatosL,candidatosP,candidatos1091\n";
    for (int zona=0;zona<3;++zona) {
        Entero inicio=INICIOS[zona];
        auto pasa=criba(400*inicio,ANCHO*BLOQUES,1091);
        for (int i=0;i<BLOQUES;++i) {
            Entero q=inicio+i;
            Entero previo=anterior(400*q);
            auto r=bloque(q,previo,&pasa[i*ANCHO],modelo,nullptr);
            out<<char('A'+zona)<<","<<q<<","<<previo;
            for (int v:r.elegidos) out<<","<<v;
            for (int v:r.cantidad) out<<","<<v;
            out<<"\n";
        }
        cout<<"Zona "<<char('A'+zona)<<" generada sin incorporar etiquetas al modelo."<<endl;
    }
    out.close();
    assert(out);
}
