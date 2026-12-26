// Comprobación independiente de las primeras filas en el eje de enteros.
#include <array>
#include <set>
#include <vector>
#include <fstream>
#include <algorithm>
#include <iostream>
#include <cassert>
#include <cstdint>
using namespace std;
using U=uint64_t;
int main(){
 constexpr int N=1000000;
 set<int> s,bas;
 vector<int> a={1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400};
 for(int i:a)for(int j:a){
    if((i+j)%10==0)bas.insert(i+j);
    for(int l:a)if((i+j+l)%2 && (i+j+l)%5)s.insert(i+j+l);
 }
 vector<int> S(s.begin(),s.end()),B(bas.begin(),bas.end());
 assert(S.size()==215 && B.size()==53);
 unsigned top=400*N+809;
 vector<bool> tachado(top+1);
 for(unsigned p=2;p*p<=top;++p)if(!tachado[p])
    for(unsigned i=p*p;i<=top;i+=p)tachado[i]=true;
 array<int,810> num{},hh{};
 array<int,14> qh{};
 vector<int> yes;
 array<int,215> pos{};
 int maxp=0;
 for(int k=1;k<=N;++k){
    int l=0;
    for(int r:S) if(!tachado[400*k+r])pos[l++]=r;
    ++hh[l];
    int gs=0;
    for(int b:B){
        unsigned n=400*k+b;
        if(!tachado[n+1]&&!tachado[n+3]&&!tachado[n+7]&&!tachado[n+9])gs++;
    }
    ++qh[gs];
    if(l<maxp*2)continue;
    num.fill(0);
    for(int j=0;j<l;++j)for(int i=0;i<j;++i)++num[(pos[i]+pos[j])/2];
    int h=*max_element(num.begin(),num.end());
    if(h>=maxp){
        if(h>maxp)yes.clear();
        maxp=h;
        for(int c=0;c<810;++c)if(num[c]==maxp)yes.push_back(k*400+c);
    }
 }
 cout<<"Máximo de pares de primos distintos con centro común "<<maxp<<"; centros";
 for(int c:yes)cout<<" "<<c;
 cout<<"\n";
 ofstream f("frecuencias_control.csv");
 f<<"primos_individuales,filas\n";
 for(unsigned i=0;i<hh.size();++i)if(hh[i])f<<i<<","<<hh[i]<<"\n";
 for(int i=0;i<14;++i)if(qh[i])cout<<i<<" grupos en "<<qh[i]<<" filas\n";
}
