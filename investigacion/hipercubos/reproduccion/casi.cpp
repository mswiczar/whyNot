// Búsqueda exhaustiva para 13, 14, 15 o 16 primos en 16 vértices.
// c++ -O3 -std=c++17 casi.cpp -lz -o casi
// ./casi > casi.txt
#define ONLY_NEAR
#include "buscar16.cpp"
using Cube = array<int,5>;
struct Near {
    U sig[1000],key;
    int residue;
    vector<I> freq=vector<I>(maxDiff);
    vector<unsigned char> present=vector<unsigned char>(maxDiff);
    vector<int> pos,adj;
    int corner[16],steps[4];
    set<Cube> results;
    I tag=0;
    bool sofit;
    int threshold;
    U signatureOf(I v)const{return sig[v/1000000]+sig[(v/1000)%1000]+sig[v%1000];}
    int value(int x) const {return residue+999*x;}
    bool valid(int x)const {
        if(x<0 || x>=int(maxDiff))return false;
        if(present[x])return true;
        const int n=value(x);
        return n>=1 && n<int(limit) && signatureOf(n)==key;
    }
    void record(int score){
        Cube id{};
        id[0]=value(*min_element(corner,corner+16));
        for(int i=0;i<4;i++)id[i+1]=999*abs(steps[i]);
        sort(id.begin()+1,id.end());
        if(!results.insert(id).second)return;
        printf("%s,%d,%d,%d,%d,%d,%d\n",sofit?"sofit":"clasica",score,id[0],id[1],id[2],id[3],id[4]);
    }
    void extend(int k,int first,int misses){
        const int m=1<<k;
        for(int j=first;j<=int(adj.size())-(4-k);j++){
            const int d=adj[j];
            int lost=misses;
            bool ok=true;
            for(int i=0;i<m;i++){
                int v=corner[i]+d;
                if(i>0 && !valid(v)){ok=false;break;}
                if(!present[v] && ++lost>16-threshold){ok=false;break;}
                for(int r=0;r<m;r++)if(corner[r]==v){ok=false;break;}
                if(!ok)break;
                corner[m+i]=v;
            }
            if(!ok)continue;
            steps[k]=d;
            if(k==3)record(16-lost);
            else extend(k+1,j+1,lost);
        }
    }
    void inspect(const Rec* g,int n){
        if(n<threshold)return;
        key=g[0].key;
        residue=g[0].n%999;
        pos.clear();
        tag+=16;
        int enough=0;
        // Cada paso debe conservar al menos 8 - (16 - umbral) pares primos.
        const I need=tag+threshold-8;
        for(int j=0;j<n;++j){
            const int x=g[j].n/999;
            assert(value(x)==int(g[j].n));
            for(int y:pos){
                I& f=freq[x-y];
                if(f<tag)f=tag+1;
                else if(f<need && ++f==need)++enough;
            }
            pos.push_back(x);
        }
        if(enough<4)return;
        // Como cada vértice que falta anula a lo sumo cinco posibles centros,
        // tres faltantes dejan al menos un centro con sus cuatro vecinos primos.
        for(int x:pos)present[x]=1;
        for(int x:pos){
            adj.clear();
            for(int y:pos)if(x!=y && freq[abs(y-x)]==need)adj.push_back(y-x);
            if(adj.size()<4)continue;
            corner[0]=x;
            extend(0,0,0);
        }
        for(int x:pos)present[x]=0;
    }
    void run(bool mode,int cutoff){
        threshold=cutoff;
        sofit=mode;
        for(int n=0;n<1000;n++)sig[n]=signature(n,sofit);
        vector<Rec> rows;
        for(int sum=0;sum<=2997;sum++){
            rows.clear();
            for(I n:groups[sum])rows.push_back({signatureOf(n),n});
            sort(rows.begin(),rows.end(),[](const Rec& a,const Rec& b){
                return a.key==b.key?a.n<b.n:a.key<b.key;
            });
            for(int i=0,r=0;i<int(rows.size());i=r){
                r=i+1;
                while(r<int(rows.size()) && rows[r].key==rows[i].key)r++;
                inspect(rows.data()+i,r-i);
            }
            if(sum%250==0)fprintf(stderr,"%s, suma %d, %.1f s, %zu cubos\n",sofit?"sofit":"clásica",sum,elapsed(),results.size());
        }
        fflush(stdout);
    }
};
int main(int argc,char** argv){
    int q=argc>1?atoi(argv[1]):13;
    if(q<13 || q>16)return 1;
    build(nullptr);
    puts("notacion,primos,base,paso1,paso2,paso3,paso4");
    Near().run(false,q);
    Near().run(true,q);
}
