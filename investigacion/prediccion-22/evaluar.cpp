// Segunda etapa. Lee las propuestas cerradas, sin modificar las elecciones.
#include "comunes.hpp"
#include <algorithm>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

struct Lote {
    int vacios=0, primos=0;
    int candidatos[4]{}, gana[2]{}, pierde[2]{}, aciertos[6][2]{};
    double uniforme=0;
    void escribir(ostream &f, char zona, int lote) const {
        f<<zona<<','<<lote<<','<<LOTE<<','<<vacios;
        for (int c:candidatos) f<<','<<c;
        f<<','<<primos<<','<<fixed<<setprecision(12)<<uniforme;
        for (auto &m:aciertos) f<<','<<m[0]<<','<<m[1];
        for (int i=0;i<2;i++) f<<','<<gana[i]<<','<<pierde[i];
        f<<'\n';
    }
};

array<Entero,400> claves() {
    array<Entero,400> c{};
    ifstream f("geometria.csv");
    string l; getline(f,l);
    for (int r=0;r<400;++r) {
        getline(f,l);
        assert(stoi(l)==r);
        c[r]=stoull(l.substr(l.rfind(',')+1));
    }
    return c;
}

int main() {
#ifdef NDEBUG
#error Compilar sin NDEBUG para mantener las verificaciones.
#endif
    const auto clave=claves();
    ifstream f("propuestas.csv");
    ofstream out("lotes.csv"), muestra("ejemplos.csv");
    string linea;
    getline(f,linea);
    muestra<<linea<<",primer_primo,primos\n";
    out<<"zona,lote,bloques,vacios,candidatos97,candidatosL,candidatosP,candidatos1091,primos,uniforme";
    for (auto nombre:REGLAS) out<<','<<nombre<<"_any,"<<nombre<<"_first";
    out<<",gana_any,pierde_any,gana_first,pierde_first\n";
    for (int z=0;z<3;z++) {
        Entero origen=400*INICIOS[z];
        const int total=400*BLOQUES;
        const int margen=4000;
        auto completa=verdad(origen-margen,total+margen);
        auto criba_corta=criba(origen,total,1091);
        Entero ultimo=0;
        for (int j=0;j<margen;j++)
            if (completa[j]==2) ultimo=origen-margen+j;
        assert(ultimo);
        Lote l;
        int chequeos=0;
        for (int i=0;i<BLOQUES;i++) {
            getline(f,linea);
            auto campos=linea;
            replace(campos.begin(),campos.end(),',',' ');
            istringstream s(campos);
            char zona;
            Entero q,previo;
            s>>zona>>q>>previo;
            assert(zona=='A'+z && q==INICIOS[z]+i && previo==ultimo);
            int elige[6],cant[4];
            for (int &a:elige) s>>a;
            for (int &a:cant) s>>a;
            assert(s);
            auto estado=&completa[margen+400*i];
            int primero=-1,cuantos=0,restantes[4]{};
            for (int r=0;r<400;r++) {
                const Entero n=400*q+r;
                if (estado[r]==2) {
                    ++cuantos;
                    if (primero<0) primero=r;
                    ultimo=n;
                }
                auto paso=criba_corta[400*i+r];
                if (!paso) {
                    assert(estado[r]!=2);
                    continue;
                }
                // Control aritmético directo del conjunto de candidatos. No usa
                // vectores, vecinos ni cantidades de caminos calculadas en vivo.
                int digitos=(r>=100)+(r/10%10!=0)+(r%10!=0);
                bool okL=gcd(n,Entero(400*digitos-r))==1;
                auto g=gcd(n,clave[r]);
                bool okP=okL && (g==1 || g==n);
                bool vivos[]={true,okL,okP,paso==2};
                for (int j=0;j<4;j++) {
                    if (vivos[j]) {
                        if (++restantes[j]==1) assert(elige[j]==r);
                    } else assert(estado[r]!=2);
                }
                for (int j=4;j<=5;j++) if (elige[j]==r) assert(okP);
            }
            l.vacios+=cuantos==0;
            l.primos+=cuantos;
            for (int j=0;j<4;j++){
                assert(cant[j]==restantes[j] && ((cant[j]==0)==(elige[j]==-1)));
                l.candidatos[j]+=cant[j];
            }
            if (cant[2]) l.uniforme+=double(cuantos)/cant[2];
            bool acierta[6][2]{};
            for (int j=0;j<6;j++){
                int a=elige[j];
                assert(a>=-1 && a<400);
                if (j>=4) assert((a<0)==(cant[2]==0));
                if (a<0) continue;
                assert(criba_corta[400*i+a]);
                bool primo=estado[a]==2;
                assert(es_primo(400*q+a)==primo);
                ++chequeos;
                acierta[j][0]=primo;
                acierta[j][1]=a==primero;
                for (int h=0;h<2;h++) l.aciertos[j][h]+=acierta[j][h];
            }
            for (int h=0;h<2;h++){
                l.gana[h]+=acierta[5][h]&&!acierta[4][h];
                l.pierde[h]+=!acierta[5][h]&&acierta[4][h];
            }
            if (i%5000==0) muestra<<linea<<','<<primero<<','<<cuantos<<'\n';
            if ((i+1)%LOTE==0) {
                l.escribir(out,zona,(i+1)/LOTE);
                l=Lote{};
            }
        }
        cout<<char('A'+z)<<" · "<<chequeos<<" propuestas contrastadas por dos métodos."<<endl;
    }
    assert(!getline(f,linea));
    out.close();muestra.close();assert(out&&muestra);
}
