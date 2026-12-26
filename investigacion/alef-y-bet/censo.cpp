// Control de la representación aditiva en dos intervalos finitos.
#include <algorithm>
#include <array>
#include <cassert>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <set>
#include <vector>
#include <numeric>
#include <string>
using namespace std;
using U=uint64_t;
using I=unsigned;
constexpr I MAXN=100000000;
const int vals[22]={1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400};
struct Dato {
 vector<int> bases;
 int formas=0, alef=0, unidad=0;
 bool doble_decena=false;
};
Dato clasificar(I n) {
 Dato a;
 set<int> v;
 for(int i:vals)for(int j:vals)if(j>=i)for(int k:vals)if(k>=j){
    I s=i+j+k;
    if(n<s+400||(n-s)%400)continue;
    ++a.formas;
    if(i==1)++a.alef;
    for(int m:{i,j,k})if(m>1)v.insert(m);
    if(i<10 && j%10==0 && k%10==0){a.unidad=i; a.doble_decena=true;}
 }
 a.doble_decena = a.doble_decena && a.formas==1;
 a.bases.assign(v.begin(),v.end());
 assert(a.formas);
 return a;
}
U elevar(U a,I e,I n){
 U y=1;
 while(e) {
    if(e&1)y=y*a%n;
    e>>=1; a=a*a%n;
 }
 return y;
}
bool fuerte(I n,int a){
 I s=__builtin_ctz(n-1);
 U x=elevar(a,(n-1)>>s,n);
 if(x==1||x==n-1)return true;
 for(I i=1;i<s;++i){
   x=x*x%n;
   if(x==n-1)return true;
   if(x==1)return false;
 }
 return false;
}
struct Grupo{
 U todos=0, primos=0, compuestos=0, pasan=0, solo2=0, si_alef=0, siempre=0, sin_unidad=0;
 void sumar(bool pr,bool pasa,bool f2,bool alef,bool omitir) {
   ++todos;
   if(pr){++primos;return;}
   ++compuestos;
   pasan+=pasa; solo2+=f2; si_alef+=pasa&&(!alef||f2); siempre+=pasa&&f2;
   sin_unidad+=omitir;
 }
 void imprimir(ostream& f,int tramo,string nombre)const {
   f<<tramo<<","<<nombre<<","<<todos<<","<<primos<<","<<compuestos<<","<<pasan<<","<<solo2<<","<<si_alef<<","<<siempre<<","<<sin_unidad<<"\n";
 }
};
int main() {
 vector<bool> compuesto(MAXN+1,false);
 for(I p=2;p*p<=MAXN;++p)if(!compuesto[p])
    for(I j=p*p;j<=MAXN;j+=p)compuesto[j]=true;
 // Después de 1209 están disponibles todas las sumas admisibles (s <= 809).
 array<Dato,400> cat;
 for(int r=1;r<400;r+=2)if(r%5)cat[r]=clasificar(1600+r);
 ofstream resumen("resultados.csv"), detalle("casos.csv");
 resumen<<"tramo,clase,enteros,primos,compuestos,pasan_letras,pasan_solo_fermat2,pasan_letras_con_fermat2_si_alef,pasan_letras_con_fermat2_siempre,pasan_sin_unidad\n";
 detalle<<"tramo,n,formas,formas_con_alef,bases,pasa_fermat2\n";
 for(int tramo=1;tramo<=2;tramo++) {
   Grupo tot,g[4],a[3],ef[4],control[10];
   I inf=tramo==1?403:1000001,sup=tramo==1?1000000:MAXN;
   for(I n=inf;n<=sup;n+=2)if(n%5){
     Dato inicial;
     if(n<1209)inicial=clasificar(n);
     const auto& t=n<1209?inicial:cat[n%400];
     bool pr=!compuesto[n];
     bool alef=t.alef>0, unica=t.formas==1;
     assert((unica&&alef)==(t.bases.size()<3));
     bool pasa=true,p2=true,resto=true;
     // Todos los primos del tramo superan toda base individual (< n).
     // Se evalúan los compuestos y se miden exclusivamente los que escapan.
     if(!pr) {
       p2=elevar(2,n-1,n)==1;
       if(t.doble_decena){
          for(auto b:t.bases)if(b!=t.unidad&&!fuerte(n,b)){resto=false;break;}
          pasa=resto&&(t.unidad==1||fuerte(n,t.unidad));
       }else{
          for(auto b:t.bases)if(!fuerte(n,b)){pasa=false;break;}
          resto=pasa;
       }
       if(pasa){
          detalle<<tramo<<","<<n<<","<<t.formas<<","<<t.alef<<",";
          for(auto b:t.bases)detalle<<b<<" ";
          detalle<<","<<int(p2)<<"\n";
       }
     }
     auto inc=[&](Grupo&z){z.sumar(pr,pasa,p2,alef,resto);};
     inc(tot);inc(g[2*int(!unica)+int(!alef)]);
     inc(a[!alef?0:t.alef==t.formas?2:1]);
     inc(ef[min(size_t(3),t.bases.size())]);
     if(t.doble_decena)inc(control[t.unidad]);
   }
   tot.imprimir(resumen,tramo,"total");
   for(int i=0;i<4;i++){
     const string nombres[]={"unica_con_alef","unica_sin_alef","varias_con_alef","varias_sin_alef"};
     g[i].imprimir(resumen,tramo,nombres[i]);
     ef[i].imprimir(resumen,tramo,i<3?"bases_"+to_string(i):"bases_3_o_mas");
   }
   for(int i=0;i<3;i++)a[i].imprimir(resumen,tramo,vector<string>{"nunca_alef","a_veces_alef","siempre_alef"}[i]);
   for(int r:{1,3,7,9})control[r].imprimir(resumen,tramo,"unidad_"+to_string(r));
   resumen.flush();detalle.flush();tot.imprimir(cout,tramo,"total");cout.flush();
 }
}
