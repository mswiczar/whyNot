// Censo de cubos aditivos de dimensión cuatro con 16 primos distintos.
// Compilar con c++ -O3 -std=c++17 buscar16.cpp -lz -o buscar16
// ./buscar16 [ruta a primes_9d_halfgaps.bin.gz] > resultados.txt
// El argumento opcional compara uno a uno con el catálogo de whyNot.
#include <algorithm>
#include <array>
#include <cassert>
#include <chrono>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <set>
#include <vector>
#include <zlib.h>
using namespace std;
using U = uint64_t;
using I = uint32_t;
constexpr I limit = 1000000000;
constexpr I maxDiff = limit/999+2;
const auto startTime=chrono::steady_clock::now();
double elapsed(){return chrono::duration<double>(chrono::steady_clock::now()-startTime).count();}
vector<I> groups[2998];

// Firma exacta aditiva. Dos bits por carácter (a lo sumo una vez por bloque),
// salvo tav en la versión clásica, que puede aparecer hasta seis veces.
U signature(int n, bool sofit) {
    int h=n/100,t=n/10%10,u=n%10;
    U s=0;
    if(n%100==15 || n%100==16){
        s+=U(1)<<16; // tet
        u=n%100-9;
        t=0;
    }
    if(u) s+=U(1)<<(2*(u-1));
    if(t) s+=U(1)<<(18+2*(t-1));
    if(!sofit) {
        s+=U(h/4)<<54;
        h%=4;
    }
    if(h) s+=U(1)<<(36+2*(h-1));
    return s;
}

// Criba independiente. El índice de un impar n es n/2.
void build(const char* path){
    vector<unsigned char> bits(limit/16+1);
    auto marked=[&](I n){return bits[n>>4]&(1u<<((n>>1)&7));};
    for(I p=3;p*p<limit;p+=2)
        if(!marked(p)) for(I n=p*p;n<limit;n+=2*p) bits[n>>4]|=1u<<((n>>1)&7);
    gzFile f=path?gzopen(path,"rb"):nullptr;
    if(path && !f){fprintf(stderr,"No se pudo abrir el catálogo.\n");exit(2);}
    groups[2].push_back(2);
    I previous=2,count=1;
    for(I n=3;n<limit;n+=2) if(!marked(n)){
        if(f && n>3 && gzgetc(f)!=int((n-previous)/2)) {
            fprintf(stderr,"Diferencia con el catálogo en %u.\n",n);exit(3);
        }
        previous=n;
        groups[n/1000000+(n/1000)%1000+n%1000].push_back(n);
        ++count;
    }
    if(f){
        if(gzgetc(f)!=-1 || !gzeof(f)){fprintf(stderr,"Final de catálogo inesperado.\n");exit(4);}
        gzclose(f);
    }
    assert(count==50847534 && previous==999999937);
    printf("Primos %u, último %u, comparación completa con catálogo %s\n",count,previous,f?"sí":"omitida");
    fprintf(stderr,"Criba en %.1f s\n",elapsed());
}

struct Rec { U key; I n; };
struct Search {
    // Todos los números de un grupo comparten el mismo resto módulo 999.
    vector<unsigned char> inGroup=vector<unsigned char>(maxDiff);
    vector<I> freq=vector<I>(maxDiff);
    vector<I> pos,eligible,edges;
    I corner[16]={},step[4]={},base=0,top=0;
    U bags=0,large=0,canHave=0,perfect=0,includingMixed=0,checkedPairs=0;
    size_t maxSize=0;
    I largestExample=0;
    bool sofit;
    int digits(I n){
        int k=1;
        while(n>=10){n/=10;k++;}
        return k;
    }
    void found(){
        I lo=base+corner[0]*999,hi=base+corner[15]*999;
        bool same=digits(lo)==digits(hi);
        printf("CUBO %s %s %u %u %u %u %u\n",sofit?"sofit":"clásica",same?"uniforme":"mixto",
            lo,step[0]*999,step[1]*999,step[2]*999,step[3]*999);
        perfect+=same;
        includingMixed++;
    }
    // Invariante: corner contiene las 2^k sumas distintas obtenidas con los k
    // pasos ya elegidos. Cada nuevo paso traslada el conjunto completo.
    void extend(int k,int first){
        const int m=1<<k;
        for(int j=first;j<=int(edges.size())-(4-k);++j){
            const I delta=edges[j];
            if(corner[m-1]+(4-k)*delta>top) break;
            bool ok=true;
            for(int i=0;i<m;i++){
                I v=corner[i]+delta;
                if(!inGroup[v]){ok=false;break;}
                for(int h=0;h<m;h++)if(v==corner[h]){ok=false;break;}
                if(!ok)break;
                corner[m+i]=v;
            }
            if(!ok)continue;
            step[k]=delta;
            if(k==3) found();
            else extend(k+1,j+1);
        }
    }
    void inspect(const Rec* g,int length){
        ++bags;
        if(size_t(length)>maxSize){maxSize=length;largestExample=g[0].n;}
        if(length<16)return;
        ++large;
        base=g[0].n;
        pos.clear();eligible.clear();
        // Marca nueva para recuperar los recuentos sin vaciar un millón de
        // posiciones por grupo. Los cuatro bits bajos cuentan de cero a ocho.
        const I tag=I(large)<<4;
        for(int i=0;i<length;i++){
            const I v=(g[i].n-base)/999;
            assert(base+999*v==g[i].n);
            for(const I u:pos){
                I d=v-u;
                I& val=freq[d];
                if(val<tag) val=tag+1;
                else if(val<tag+8 && ++val==tag+8) eligible.push_back(d);
            }
            pos.push_back(v);
        }
        checkedPairs+=U(length)*(length-1)/2;
        // Cada eje de un 4-cubo tiene ocho aristas paralelas con igual paso.
        if(eligible.size()<4)return;
        ++canHave;
        top=pos.back();
        sort(eligible.begin(),eligible.end());
        for(I u:pos)inGroup[u]=1;
        for(int i=0;i<=length-16;i++){
            const I u=pos[i];
            edges.clear();
            for(I d:eligible){
                if(u+d>top) break;
                if(inGroup[u+d]) edges.push_back(d);
            }
            if(edges.size()<4)continue;
            corner[0]=u;
            extend(0,0);
        }
        for(I u:pos)inGroup[u]=0;
    }
    void run(bool mode){
        sofit=mode;
        U sig[1000];
        for(int n=0;n<1000;n++)sig[n]=signature(n,mode);
        vector<Rec> rows;
        for(int sum=0;sum<=2997;sum++){
            rows.clear();
            for(const I n:groups[sum])rows.push_back({sig[n/1000000]+sig[(n/1000)%1000]+sig[n%1000],n});
            sort(rows.begin(),rows.end(),[](const Rec& a,const Rec& b){
                return a.key==b.key ? a.n<b.n : a.key<b.key;
            });
            for(int i=0,r=0;i<int(rows.size());i=r){
                r=i+1;
                while(r<int(rows.size()) && rows[r].key==rows[i].key)r++;
                inspect(rows.data()+i,r-i);
            }
            if(sum%500==0)fprintf(stderr,"%s suma %d, %.1f s, cubos %llu\n",mode?"sofit":"clásica",sum,elapsed(),(unsigned long long)includingMixed);
        }
        printf("%s | grupos %llu | máximo %zu (menor %u) | grupos de 16 o más %llu | al menos 4 diferencias con 8 pares %llu | pares revisados %llu | 16/16 con igual cantidad de cifras %llu | 16/16 incluyendo mixtos %llu\n",
            mode?"sofit":"clásica",(unsigned long long)bags,maxSize,largestExample,(unsigned long long)large,
            (unsigned long long)canHave,(unsigned long long)checkedPairs,(unsigned long long)perfect,(unsigned long long)includingMixed);
        fflush(stdout);
    }
};
#ifndef ONLY_NEAR
int main(int argc,char** argv){
    build(argc>1?argv[1]:nullptr);
    Search().run(false);
    Search().run(true);
}
#endif
