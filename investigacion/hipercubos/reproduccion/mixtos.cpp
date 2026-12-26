// Comprobación complementaria de longitudes mixtas hasta diez cifras en guematría clásica.
// c++ -std=c++17 -O3 mixtos.cpp -o mixtos
// ./mixtos > mixtos.txt
// Los bloques se leen de a tres desde la derecha. Se conserva el
// multiconjunto de letras canónicas sin los signos de orden.
// Cada fila indica el vértice mínimo y los cuatro pasos crecientes.
#include <algorithm>
#include <map>
#include <vector>
#include <array>
#include <cstdint>
#include <cstdio>
#include <cmath>
#include <cassert>
#include <chrono>
#include <numeric>
using namespace std;
using L=long long;
using I=unsigned;
const L billion=1000000000LL;
auto start=chrono::steady_clock::now();
double tim(){return chrono::duration<double>(chrono::steady_clock::now()-start).count();}
vector<unsigned char> composites(10*billion/16);
bool prime(L n){if(n<=1)return false;const L x=n;return !(composites[x>>4]&(1<<((x>>1)&7)));}
void sieve(){
  vector<int> p;
  for(int n=3;n<100000;n+=2){
    bool good=1;for(int j:p){if(j*j>n)break;if(n%j==0){good=0;break;}}
    if(good)p.push_back(n);
  }
  const int page=4*1024*1024;
  for(L x=0;x<10*billion;x+=page){
    auto* data=composites.data()+(x>>4);
    int len=int(min(10*billion-x,L(page)));
    for(int j:p){
      if(L(j)*j>=x+len)break;
      L v=max(L(j)*j,(x+j-1)/j*j);
      if(v%2==0)v+=j;
      for(int m=int(v-x);m<len;m+=j*2)data[m>>4]|=1<<((m>>1)&7);
    }
  }
  fprintf(stderr,"Sieve %.2f s\n",tim());
}
const int universe=5005010;
vector<I> countD(universe);
vector<unsigned char> here(universe);
int pts[16],step[4];I tag=0;
L source;
vector<int> incident;
L trials=0,solutions=0;
void expand(int k,int from){
  const int half=1<<k;
  for(int i=from;i<=int(incident.size())-4+k;i++){
    int d=incident[i];
    if(pts[half-1]+(4-k)*d>=universe)break;
    bool ok=1;
    for(int j=half-1;j>=0;j--){
      int x=pts[j]+d;
      if(!here[x]){ok=0;break;}
      for(int t=j+1;t<half;t++)if(pts[t]==x){ok=0;break;}
      if(!ok)break;
      pts[j+half]=x;
    }
    if(!ok)continue;
    step[k]=d;
    if(k<3)expand(k+1,i+1);
    else{
      if(source+1998LL*pts[15]<billion)continue;
      printf("%lld",source+1998LL*pts[0]);
      for(int j=0;j<4;j++)printf(" %lld",1998LL*step[j]);
      printf("\n");fflush(stdout);
      ++solutions;
    }
  }
}
vector<int> P,candidates;
void search(const vector<L>& values){
  if(values.size()<16)return;
  source=values[0];P.clear();candidates.clear();tag+=16; assert(tag!=0);
  for(auto x:values){
    int v=int((x-source)/1998);
    assert(1998LL*v+source==x);
    for(int u:P){
      int d=v-u;
      I& f=countD[d];
      if(f<tag)f=tag+1;
      else if(f<tag+8 && ++f==tag+8)candidates.push_back(d);
    }
    P.push_back(v);
  }
  if(candidates.size()<4)return;
  for(int a:P)here[a]=1;
  sort(candidates.begin(),candidates.end());
  for(int j=0;j<=int(P.size())-16;++j){
    int a=P[j];if(source+1998LL*a>=billion)break;incident.clear();
    for(int d:candidates){
      if(a+d>P.back())break;
      if(here[a+d])incident.push_back(d);
    }
    if(incident.size()>=4){
      pts[0]=a;
      expand(0,0);
    }
  }
  for(int a:P)here[a]=0;
}

using Key=uint64_t;
Key lowkey(int n){
  if(n==15||n==16)return (Key(1)<<24)+(Key(1)<<(3*(n-10)));
  Key k=0;
  if(n%10)k+=Key(1)<<(3*(n%10-1));
  if(n/10)k+=Key(1)<<(27+3*(n/10-1));
  return k;
}
int main(){
  sieve();
  // Las centenas clásicas tienen 0..2 tav y, opcionalmente, qof, resh
  // o shin. Se usan dos bits por resto y el recuento de tav por separado.
  map<int,vector<L>> hs;
  for(int i=0;i<1000;i++){
    int a=i/100,b=i/10%10,c=i%10;
    int id=(1<<(2*(a%4)))+(1<<(2*(b%4)))+(1<<(2*(c%4)))+256*(a/4+b/4+c/4);
    hs[id].push_back(100*(L(a)*1000000LL+b*1000+c));
  }
  // La primera cifra es un cuarto bloque de una sola unidad o cero. En los tres
  // restantes se incluyen decenas y unidades, con los casos 15 y 16.
  // La última cifra debe ser 1, 3, 7 o 9 para poder ser primo.
  map<Key,vector<L>> ls;
  for(int d=0;d<=9;d++)for(int a=0;a<100;a++)for(int b=0;b<100;b++)for(int c=0;c<100;c++){
    if(c%2==0 || c%5==0)continue;
    ls[lowkey(d)+lowkey(a)+lowkey(b)+lowkey(c)].push_back(L(d)*billion+L(a)*1000000+b*1000+c);
  }
  vector<vector<L>> h,l;
  for(auto &k:hs)h.push_back(std::move(k.second));
  for(auto &k:ls)l.push_back(std::move(k.second));
  auto dec=[](const vector<L>&a,const vector<L>&b){return a.size()>b.size();};
  stable_sort(h.begin(),h.end(),dec);stable_sort(l.begin(),l.end(),dec);
  vector<L> vals;
  L totalPrimes=0;
  int ranks=0;
  fprintf(stderr,"Firmas de centenas %zu y bajas %zu\n",h.size(),l.size());
  for(const auto&H:h){
    for(const auto&U:l){
        const L first=U[0]+H[0];
        // Todas las diferencias son múltiplos de 999.
        if(U[0]>=billion || U.back()<billion)continue;
        if(first%3==0 || first%37==0)continue;
        vals.clear();
        for(L a:U)for(L b:H){
          L v=a+b;
          if(prime(v))vals.push_back(v);
        }
        totalPrimes+=vals.size();
        if(vals.size()<16 || vals.front()>=billion || vals.back()<billion)continue;
        sort(vals.begin(),vals.end());trials++;search(vals);
    }
    fprintf(stderr,"%.2f s, firmas %d/%zu, grupos %lld, soluciones %lld\n",tim(),++ranks,h.size(),trials,solutions);
  }
  fprintf(stderr,"Primos en firmas investigadas %lld, grupos con 16 o más primos %lld, soluciones %lld\n",totalPrimes,trials,solutions);
}
