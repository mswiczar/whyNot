// Censo de todos los grupos admisibles en [lo,hi], con repetición de letras.
#include <vector>
#include <array>
#include <string>
#include <cassert>
#include <fstream>
#include <thread>
#include <atomic>
#include <sstream>
#include <chrono>
#include <iostream>
#include <algorithm>
#include <cstdint>
#include <cstdlib>
using namespace std;
using u64=uint64_t;
using u32=uint32_t;
using u128=__uint128_t;
constexpr u64 M=646969323;  // 3*7*11*13*17*19*23*29
constexpr unsigned TAM=512;
constexpr u64 L=M*TAM*64;
struct Filtro{
  unsigned p,inv;
  u64 mult;
  Filtro(unsigned p):p(p),inv(1),mult(~u64(0)/p){
    if(p>29)while((64*M*inv)%p!=1)++inv;
  }
  unsigned mod(u64 x) const {
    u64 a=x-u64((u128(mult)*x)>>64)*p;
    return unsigned(a>=p?a-p:a);
  }
};
vector<Filtro> prim;
struct Patron {
  const Filtro *div;
  vector<u64> mask;
  vector<uint8_t> no;
  Patron(const Filtro &f,const vector<unsigned>&s):div(&f),no(f.p){
    unsigned p=f.p;
    for(unsigned a=0;a<p;++a) for(unsigned x:s)if((400*a+x)%p==0){no[a]=1;break;}
    if(p<=29 || p>163)return;
    mask.resize(p+TAM);
    for(unsigned i=0;i<p;++i) {
      u64 m=0;
      for(unsigned j=0;j<64;++j)if(!no[(M*(64*i+j))%p])m|=u64(1)<<j;
      mask[i]=m;
    }
    for(unsigned i=p;i<p+TAM;++i)mask[i]=mask[i-p];
  }
};
bool primo_rechazo(u64 n){
  // Solo se usa para excluir compuestos por el pequeño teorema de Fermat.
  u64 e=n-1,y=1;
  for(int i=63-__builtin_clzll(e);i>=0;--i) {
    y=(u128(y)*y)%n;
    if((e>>i)&1){y+=y;if(y>=n)y-=n;}
  }
  return y==1;
}
bool primo_exacto(u64 n) {
  if(n%2==0 || n%3==0)return false;
  for(u64 d=5,j=2;d*d<=n;d+=j,j=6-j)if(n%d==0)return false;
  return true;
}
struct Salida {u64 tras163=0,tras397=0,tras997=0; vector<u64> hallados;};
struct Criba {
  vector<unsigned> suf;
  vector<Patron> patrones;
  vector<unsigned> x;
  vector<Filtro> largas;
  array<bool,810> delta{};
  Criba(const vector<int>&bs){
    for(int b:bs) for(int r:{1,3,7,9})suf.push_back(b+r);
    for(auto s:suf)delta[suf.back()-s]=true;
    x={0};
    u64 periodo=1;
    for(auto& f:prim){
      if(f.p>397 && f.p>suf.back()-suf.front()){largas.push_back(f);continue;}
      patrones.emplace_back(f,suf);
      if(f.p<=29){
        auto &nv=patrones.back().no;
        vector<unsigned> y;
        for(unsigned shift=0;shift<f.p;++shift)for(unsigned a:x){
          unsigned z=a+shift*periodo;
          if(!nv[f.mod(z)])y.push_back(z);
        }
        x.swap(y);periodo*=f.p;
      }
    }
    assert(periodo==M && !x.empty());
  }
  bool sobrevive(u64 k,Salida& res)const {
    ++res.tras163;
    for(unsigned i=36;i<patrones.size();++i) {
      auto &f=patrones[i];
      if(f.no[f.div->mod(k)])return false;
      if(f.div->p==397)++res.tras397;
    }
    u64 mayor=400*k+suf.back();
    for(const auto& f:largas){
      unsigned a=f.mod(mayor);
      if(a<=suf.back()-suf.front() && delta[a])return false;
    }
    ++res.tras997;
    for(auto s:suf)if(!primo_rechazo(400*k+s))return false;
    for(auto s:suf)if(!primo_exacto(400*k+s))return false;
    return true;
  }
  Salida correr(u64 lo,u64 hi){
    Salida res;
    for(u64 k=lo;k<=2&&k<=hi;k++){
      bool ok=true;
      for(auto s:suf)if(!primo_exacto(400*k+s))ok=false;
      if(ok)res.hallados.push_back(k);
    }
    lo=max(lo,u64(3));
    alignas(64) u64 v[TAM];
    for(u64 bloque=lo/L*L;bloque<=hi;bloque+=L){
      for(auto a:x) {
        u64 z=bloque+a;
        if(z>hi)break;
        unsigned n=min(u64(TAM),1+(hi-z)/(64*M));
        auto toma=[&](unsigned i) {
          auto &f=patrones[i];auto &d=*f.div;
          return &f.mask[d.mod(u64(d.inv)*z)];
        };
        const u64* m0=toma(8);const u64* m1=toma(9);const u64* m2=toma(10);const u64* m3=toma(11);
        for(unsigned j=0;j<n;++j)v[j]=m0[j]&m1[j]&m2[j]&m3[j];
        for(unsigned i=12;i<36;i+=4) {
          const u64* m=toma(i);const u64* b=toma(i+1);const u64* c=toma(i+2);const u64* d=toma(i+3);
          for(unsigned j=0;j<n;++j)v[j]&=m[j]&b[j]&c[j]&d[j];
        }
        for(unsigned i=0;i<n;++i) {
          u64 w=v[i];
          while(w) {
            unsigned j=__builtin_ctzll(w);w&=w-1;
            u64 k=z+M*(64*i+j);
            if(k>=lo&&k<=hi&&sobrevive(k,res))res.hallados.push_back(k);
          }
        }
      }
    }
    sort(res.hallados.begin(),res.hallados.end());
    return res;
  }
};
int main(int argc,char**argv){
  if(argc!=6){cerr<<"Uso: ./buscar grupos inicio fin hilos salida.csv\n";return 1;}
  int grupos=stoi(argv[1]), n=stoi(argv[4]);
  u64 lo=stoull(argv[2]),hi=stoull(argv[3]);
  assert(1<=lo && lo<=hi && hi<=2000000000000000ULL && n>0 && n<=12 && grupos>=3 && grupos<=6);
  for(unsigned p=3;p<=997;p+=2){
    if(p==5)continue;
    bool ok=true;for(unsigned d=3;d*d<=p;d+=2)if(p%d==0)ok=false;
    if(ok)prim.emplace_back(p);
  }
  assert(prim[8].p==31 && prim[35].p==163 && prim[36].p==167);
  vector<vector<int>> bs;
  ifstream fin("bases"+to_string(grupos)+".txt");
  string line;
  while(getline(fin,line)){
    vector<int> row; int b;istringstream ss(line);
    while(ss>>b)row.push_back(b);
    assert(int(row.size())==grupos);
    bs.push_back(row);
  }
  assert(!bs.empty());
  auto t0=chrono::steady_clock::now();
  atomic<unsigned> idx(0),ter(0);vector<Salida> data(bs.size());vector<thread> workers;
  auto tiempo=[&](){return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
  for(int j=0;j<n;++j)workers.emplace_back([&](){
    while(true){
      auto i=idx.fetch_add(1);if(i>=bs.size())break;
      Criba c(bs[i]);data[i]=c.correr(lo,hi);
      for(auto k:data[i].hallados){
        ostringstream x;x<<"HALLADO "<<k<<" bases";for(int b:bs[i])x<<" "<<b;
        cout<<x.str()<<endl;
      }
      unsigned q=++ter;
      if(q%50==0)cout<<q<<" de "<<bs.size()<<" en "<<tiempo()<<" s"<<endl;
    }
  });
  for(auto& h:workers)h.join();
  ofstream out(argv[5]);out<<"inicio,fin,bases,pasan163,pasan397,pasan997,cantidad,k\n";
  u64 a=0,b=0,c=0,num=0;
  for(unsigned i=0;i<bs.size();++i){
    auto &r=data[i];
    a+=r.tras163;b+=r.tras397;c+=r.tras997;num+=r.hallados.size();
    out<<lo<<","<<hi<<",";
    for(int q=0;q<grupos;++q)out<<(q?" ":"")<<bs[i][q];
    out<<","<<r.tras163<<","<<r.tras397<<","<<r.tras997<<","<<r.hallados.size()<<",";
    for(unsigned t=0;t<r.hallados.size();++t)out<<(t?" ":"")<<r.hallados[t];
    out<<"\n";
  }
  cout<<"Fin "<<grupos<<" "<<lo<<" "<<hi<<" pasan "<<a<<" "<<b<<" "<<c<<" soluciones "<<num<<" tiempo "<<tiempo()<<endl;
}
