// Segunda enumeración. Solo divisibilidad, sin pruebas de potencias.
// Se trabaja en columnas k=x+M*t, M=3*7*11*13*17*19*23.
// La rueda se genera por aritmética de divisores directos y el resto se
// criba en el eje t. La prueba final cubre TODOS los primos hasta la raíz.
#include <iostream>
#include <vector>
#include <array>
#include <string>
#include <cmath>
#include <cstdint>
#include <algorithm>
#include <cassert>
#include <chrono>
using U=std::uint64_t;
using namespace std;
constexpr unsigned M=22309287;
constexpr int bases[3][3]={{10,100,400},{60,90,300},{70,100,400}};
struct Patron{
    unsigned p,inv;
    vector<U> serie;
    Patron(unsigned primo,const vector<unsigned>&suf):p(primo),inv(1),serie(p) {
        while((64ULL*M*inv)%p!=1)++inv;
        assert(inv<p);
        for(unsigned w=0;w<p;++w){
            for(unsigned t=0;t<64;++t){
                U m=U(400)*M*(64*w+t);
                bool bien=true;
                for(unsigned s:suf)if((m+s)%p==0){bien=false;break;}
                if(bien)serie[w]|=U(1)<<t;
            }
        }
    }
    // x+64Mw es congruente con 64M(w+x*inv) mod p.
    void tachar(unsigned x,U* v,unsigned largo)const{
        unsigned j=U(x)*inv%p;
        while(largo) {
            unsigned n=min(largo,p-j);
            const U* mask=serie.data()+j;
            for(unsigned i=0;i<n;++i)v[i]&=mask[i];
            v+=n;largo-=n;j=0;
        }
    }
};
int main(int argc,char**argv){
    if(argc!=3)return 2;
    int id=stoi(argv[1])-1;
    U tope=stoull(argv[2]);
    if(id<0||id>2||tope==0||tope>25000000000000ULL)return 2;
    auto ini=chrono::steady_clock::now();
    vector<unsigned> suf;
    for(int b:bases[id])for(int r:{1,3,7,9})suf.push_back(b+r);
    unsigned fin=unsigned(sqrt(double(400*tope+suf.back())))+1;
    fin=max(fin,401U);
    vector<bool> compuesto(fin+1,false);
    vector<unsigned> primes;
    for(unsigned p=2;p<=fin;++p)if(!compuesto[p]){
        if(p>=401)primes.push_back(p);
        if(U(p)*p<=fin)for(unsigned i=p*p;i<=fin;i+=p)compuesto[i]=true;
    }
    vector<unsigned> xs;
    for(unsigned x=0;x<M;++x){
        bool ok=true;
        for(unsigned p:{3,7,11,13,17,19,23}) {
            for(unsigned s:suf)if((U(400)*x+s)%p==0){ok=false;break;}
            if(!ok)break;
        }
        if(ok)xs.push_back(x);
    }
    vector<Patron> filtros;
    vector<array<unsigned char,400>> prohibidos;
    vector<unsigned> cortos;
    for(unsigned p=29;p<400;++p)if(!compuesto[p]){
        if(p<=151)filtros.emplace_back(p,suf);
        else{
            cortos.push_back(p);
            array<unsigned char,400> v{};
            for(unsigned s:suf)v[(suf.back()-s)%p]=1;
            prohibidos.push_back(v);
        }
    }
    array<unsigned char,400> delta{};
    for(unsigned s:suf)delta[suf.back()-s]=1;
    unsigned distancia=suf.back()-suf.front();
    cout<<"familia "<<id+1<<" entre 1 y "<<tope<<" residuos mod "<<M<<" = "<<xs.size()<<endl;
    U cuenta=0,primero=0,filas=0,con397=0;
    vector<U> linea(tope/M/64+1);
    for(unsigned x:xs) {
        if(x>tope)continue;
        U maxT=(tope-x)/M;
        unsigned n=maxT/64+1;
        fill_n(linea.begin(),n,~U(0));
        linea[n-1]>>=63-maxT%64;
        if(x==0)linea[0]&=~U(1);
        for(auto& f:filtros)f.tachar(x,linea.data(),n);
        for(unsigned w=0;w<n;++w){
            U v=linea[w];
            while(v){
                unsigned j=__builtin_ctzll(v);
                v&=v-1;
                U k=x+U(M)*(U(w)*64+j);
                assert(1<=k&&k<=tope);
                ++filas;
                U mayor=400*k+suf.back();
                bool ok=true;
                for(unsigned i=0;i<cortos.size();++i)
                    if(prohibidos[i][mayor%cortos[i]]){ok=false;break;}
                if(!ok)continue;
                ++con397;
                // p>=401 supera todas las diferencias. Si p divide un miembro,
                // mayor % p debe ser precisamente la distancia a ese miembro.
                for(unsigned p:primes){
                    if(U(p)*p>mayor)break;
                    U r=mayor%p;
                    if(r<=distancia&&delta[r]){ok=false;break;}
                }
                if(ok){
                    ++cuenta;
                    if(!primero||k<primero)primero=k;
                    cout<<"grupo "<<k<<endl;
                }
            }
        }
    }
    cout<<"pasan151 "<<filas<<" pasan397 "<<con397<<" soluciones "<<cuenta
        <<" primera "<<primero<<" segundos "<<chrono::duration<double>(chrono::steady_clock::now()-ini).count()<<endl;
}
