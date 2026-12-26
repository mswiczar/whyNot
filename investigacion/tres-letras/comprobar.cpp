#include <iostream>
#include <cstdint>
#include <string>
#include <cassert>
using namespace std;
using U=uint64_t;
int main(int argc,char**argv){
    assert(argc>2);
    U k=stoull(argv[1]);
    assert(k>=1 && k<=2000000000000000ULL);
    cout<<"k,base,final,numero,estado,divisor\n";
    unsigned cuenta=0;
    for(int i=2;i<argc;++i){
        U b=stoull(argv[i]);
        for(int r:{1,3,7,9}){
            U x=400*k+b+r;
            U factor=0;
            for(U d=2;d*d<=x;d+=(d==2?1:2))if(x%d==0){factor=d;break;}
            cout<<k<<","<<b<<","<<r<<","<<x<<","<<(factor?"compuesto":"primo")<<","<<factor<<"\n";
            if(!factor)++cuenta;
        }
    }
    cerr<<cuenta<<" primos de "<<(argc-2)*4<<" valores\n";
    return cuenta==4*unsigned(argc-2)?0:1;
}
