// Segunda búsqueda independiente de cuatro grupos. Se enumeran las bases
// desde las letras, sin utilizar el catálogo ni el filtro de Fermat.
#include <iostream>
#include <cstdint>
#include <string>
#include <array>
#include <vector>
#include <set>
#include <fstream>
#include <thread>
#include <atomic>
#include <algorithm>
#include <cassert>
#include <cmath>
using namespace std;
using U=uint64_t;
using Grupo=array<int,4>;
constexpr int M=22309287;
const int ult[4]={1,3,7,9};
vector<unsigned> primes;
vector<Grupo> familias;
struct GrupoValidado {U hasta397=0; vector<U> ks;};
struct Fila{
 unsigned p,inv=1;vector<unsigned char> veto;vector<U> word;
 Fila(unsigned p,const vector<unsigned>&ls):p(p),veto(p){
   for(unsigned j:ls)veto[(ls.back()-j)%p]=1;
   if(p>151||p<29)return;
   while((64ULL*M*inv)%p!=1)++inv;
   word.resize(p);
   for(unsigned a=0;a<p;a++)for(int bit=0;bit<64;bit++)
    if(!veto[(U(400)*M*(a*64+bit)+ls.back())%p])word[a]|=U(1)<<bit;
 }
 void aplicar(U x,U* v,unsigned largo)const {
    unsigned j=x*inv%p;
    while(largo){
        unsigned n=min(largo,p-j);
        auto w=word.data()+j;
        for(unsigned i=0;i<n;i++)v[i]&=w[i];
        j=0;largo-=n;v+=n;
    }
 }
};
void buscar(const Grupo&b,U tope,GrupoValidado&out){
 vector<unsigned> ls;
 for(int q:b)for(int r:ult)ls.push_back(q+r);
 vector<Fila> a,bajas;vector<unsigned> x={0};
 unsigned paso=1;
 for(auto p:primes){
    if(p>809)break;
    if(p<=23){
        vector<unsigned> prox;
        vector<int> posibles;
        for(unsigned x0=0;x0<p;x0++){
          bool ok=true;
          for(unsigned s:ls)if((400*x0+s)%p==0){ok=false;break;}
          if(ok)posibles.push_back(x0);
        }
        for(unsigned y:x)for(auto r:posibles){
          unsigned z=y;while(z%p!=unsigned(r))z+=paso;
          prox.push_back(z);
        }
        paso*=p;x.swap(prox);
    }else if(p<=151)a.emplace_back(p,ls);
    else bajas.emplace_back(p,ls);
 }
 assert(paso==M);
 array<bool,810> d{};for(auto r:ls)d[ls.back()-r]=true;
 vector<U> bits(tope/M/64+1);
 for(unsigned y:x){
    if(y>tope)continue;
    U maxi=(tope-y)/M;
    unsigned tam=1+maxi/64;
    fill_n(bits.begin(),tam,~U(0));bits[tam-1]>>=63-maxi%64;
    if(y==0)bits[0]&=~U(1);
    for(auto& f:a)f.aplicar(y,bits.data(),tam);
    for(unsigned j=0;j<tam;++j){
      U v=bits[j];
      while(v){
        unsigned h=__builtin_ctzll(v);v&=v-1;
        U k=y+U(M)*(U(j)*64+h);
        assert(k>=1&&k<=tope);
        U n=k*400+ls.back();bool ok=true;
        for(auto& f:bajas){
            if(f.veto[n%f.p]&&f.p<400*k+ls.front()){ok=false;break;}
            if(f.p==397)++out.hasta397;
        }
        if(!ok)continue;
        for(auto p:primes){
            if(p<=809)continue;
            if(U(p)*p>n)break;
            U q=n%p;
            if(q<810 && d[q]){ok=false;break;}
        }
        if(ok)out.ks.push_back(k);
      }
    }
 }
 sort(out.ks.begin(),out.ks.end());
}
int main(int argc,char**argv){
 if(argc!=4)return 2;
 U tope=stoull(argv[1]);int n=stoi(argv[2]);assert(n>0&&n<=10&&tope>=3&&tope<=20000000000000ULL);
 unsigned fin=unsigned(sqrt(400.0*tope+809))+1;
 vector<bool> muerto(fin+1);
 for(unsigned p=2;p<=fin;++p)if(!muerto[p]){
   if(p!=2&&p!=5)primes.push_back(p);
   if(U(p)*p<=fin)for(unsigned i=p*p;i<=fin;i+=p)muerto[i]=true;
 }
 set<int> A={100,200,300,400},B;
 for(int i=1;i<=9;++i){A.insert(i);A.insert(i*10);}
 for(int a:A)for(int b:A)if((a+b)%10==0)B.insert(a+b);
 assert(B.size()==53);
 for(int a:B)for(int b:B)if(a<b)for(int c:B)if(b<c)for(int d:B)if(c<d){
    Grupo t={a,b,c,d}; bool ok=true;
    for(int p:{3,7,11,13}){
      unsigned hit=0;
      for(int x:t)for(int z:ult)hit|=1u<<((x+z)%p);
      if(hit==(1u<<p)-1){ok=false;break;}
    }
    if(ok)familias.push_back(t);
 }
 assert(familias.size()==738);
 vector<GrupoValidado> data(familias.size());
 atomic<unsigned> pos(0);vector<thread> jobs;
 for(int i=0;i<n;++i)jobs.emplace_back([&]{
   while(true){
     unsigned j=pos.fetch_add(1);
     if(j>=familias.size())break;
     buscar(familias[j],tope,data[j]);
     if(j%100==99)cout<<j+1<<endl;
   }
 });
 for(auto &t:jobs)t.join();
 ofstream f(argv[3]);f<<"fin,bases,pasan397,cantidad,k\n";U cuenta=0,sol=0;
 for(unsigned i=0;i<familias.size();++i){
     f<<tope<<",";for(auto b:familias[i])f<<b<<" ";
     auto &r=data[i];f<<","<<r.hasta397<<","<<r.ks.size()<<",";
     cuenta+=r.hasta397;sol+=r.ks.size();
     for(auto k:r.ks){f<<k<<" ";cout<<"k "<<k<<endl;}
     f<<"\n";
 }
 cout<<"hasta "<<tope<<" supervivientes "<<cuenta<<" soluciones "<<sol<<endl;
}
