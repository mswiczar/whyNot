// Búsqueda exacta a partir de k=1. Los bloques se procesan completos.
#include <algorithm>
#include <array>
#include <cassert>
#include <chrono>
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>
using namespace std;
using U = uint64_t;
using W = __uint128_t;
using Triple = array<int,3>;
const Triple ternas[] = {{10,100,400},{60,90,300},{70,100,400}};
const unsigned esperados[] = {185640,142560,176256};
const U M=646969323, BLOQUE=64*M;
bool pequeno(unsigned n) {
    for(unsigned i=2;i*i<=n;++i) if(n%i==0)return false;
    return n>=2;
}
bool pasa(U k, int p, const Triple& bs){
    for(int b:bs) {
        int r=(400*k+b+5)%p;
        for(int d:{-4,-2,2,4})if((r+d)%p==0)return false;
    }
    return true;
}
// Para n impar primo, 2^(n-1) = 1 mod n. El recíproco no se usa.
bool prueba2(U n){
    U e=n-1, y=1;
    for(int i=63-__builtin_clzll(e);i>=0;--i){
        y=(W(y)*y)%n;
        if((e>>i)&1){y+=y;if(y>=n)y-=n;}
    }
    return y==1;
}
bool exacto(U n){
    // Todos los primos hasta 397 ya fueron probados. Probar también
    // los impares compuestos restantes es correcto y ocurre muy pocas veces.
    for(U d=399;d*d<=n;d+=2) if(n%d==0)return false;
    return true;
}
struct Filtro {
    unsigned p;
    vector<unsigned char> libre;
    vector<U> mascara;
    Filtro(unsigned p, const Triple& bs):p(p),libre(p),mascara(p) {
        for(unsigned r=0;r<p;++r) libre[r]=pasa(r,p,bs);
        if(p<=127)for(unsigned r=0;r<p;++r)for(unsigned j=0;j<64;++j)
            mascara[r]|=U(libre[(r+M*j)%p])<<j;
    }
};
int main(int argc,char**argv) {
    if(argc<3||argc>4){cerr<<"Uso: buscar familia limite [inicio]\n";return 2;}
    int g=stoi(argv[1])-1;
    U limite=stoull(argv[2]), inicio=argc==4?stoull(argv[3]):1;
    if(g<0||g>=3||inicio<1||limite<inicio||limite>2000000000000000ULL)return 2;
    const Triple& bs=ternas[g];
    auto t0=chrono::steady_clock::now();
    auto seg=[&](){return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
    vector<unsigned> rueda{0}; U periodo=1;
    vector<Filtro> A,B;
    for(unsigned p=3;p<=397;p+=2)if(p!=5&&pequeno(p)){
        if(p<=29){
            vector<unsigned> nueva;
            for(unsigned j=0;j<p;++j)for(unsigned r:rueda){
                U k=r+periodo*j;
                if(pasa(k,p,bs))nueva.push_back(unsigned(k));
            }
            rueda.swap(nueva);
            periodo*=p;
        }else (p<=127?A:B).emplace_back(p,bs);
    }
    assert(periodo==M&&rueda.size()==esperados[g]);
    cout<<"familia "<<g+1<<" bases "<<bs[0]<<" "<<bs[1]<<" "<<bs[2]<<" inicio "<<inicio<<" limite "<<limite<<endl;
    cout<<"periodo "<<periodo<<" residuos "<<rueda.size()<<" menor "<<rueda[0]<<endl;
    U n127=0,n397=0,completas=0,primero=0;
    for(U base=(inicio/BLOQUE)*BLOQUE;base<=limite;base+=BLOQUE) {
        for(unsigned a:rueda){
            U k0=base+a;
            if(k0>limite)break;
            U ms=~U(0);
            for(auto& f:A){
                ms &= f.mascara[k0%f.p];
                if(!ms)break;
            }
            while(ms){
                unsigned j=__builtin_ctzll(ms);ms&=ms-1;
                U k=k0+j*M;
                if(k<inicio||k>limite)continue;
                ++n127;
                bool ok=true;
                for(auto& f:B) if(!f.libre[k%f.p]){ok=false;break;}
                if(!ok)continue;
                ++n397;
                for(int b:bs){
                    for(int r:{1,3,7,9})if(!prueba2(400*k+b+r)){ok=false;break;}
                    if(!ok)break;
                }
                if(!ok)continue;
                ++completas;
                for(int b:bs)for(int r:{1,3,7,9}) if(!exacto(400*k+b+r))ok=false;
                if(ok) {
                    if(!primero||k<primero)primero=k;
                    cout<<"acierto "<<k<<" segundos "<<seg()<<endl;
                }
            }
        }
        U fin=min(limite,base+BLOQUE-1);
        if(primero||fin==limite||(base/BLOQUE)%25==0)
            cout<<"hasta "<<fin<<" pasan127 "<<n127<<" pasan397 "<<n397<<" completos "<<completas<<" segundos "<<seg()<<endl;
        if(primero)break;
    }
    if(primero){
        cout<<"primero "<<primero<<endl;
        for(int b:bs){cout<<"base "<<b;for(int r:{1,3,7,9})cout<<" "<<400*primero+b+r;cout<<endl;}
    }else cout<<"Sin soluciones en el intervalo."<<endl;
}
