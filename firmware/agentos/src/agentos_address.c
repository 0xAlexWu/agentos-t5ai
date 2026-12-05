#include "agentos_address.h"
#include <string.h>
static int nibble(char c)
{
    if(c>='0'&&c<='9')return c-'0';
    if(c>='a'&&c<='f')return c-'a'+10;
    if(c>='A'&&c<='F')return c-'A'+10;
    return -1;
}
bool agentos_injective_address(const char *evm, char inj[43])
{
    if(!evm || !inj || strlen(evm)!=42 || evm[0]!='0' || evm[1]!='x')return false;
    uint8_t bytes[20],words[38]; unsigned nonzero=0;
    for(unsigned i=0;i<20;++i){int a=nibble(evm[2+i*2]),b=nibble(evm[3+i*2]);if(a<0||b<0)return false;bytes[i]=(uint8_t)((a<<4)|b);nonzero|=bytes[i];}
    if(!nonzero)return false;
    /* Bech32: same 20 address bytes as Injective EVM, not a separate derived key. */
    unsigned acc=0,bits=0,n=0;
    for(unsigned i=0;i<20;++i){acc=((acc<<8)|bytes[i])&0xffff;bits+=8;while(bits>=5){bits-=5;words[n++]=(uint8_t)((acc>>bits)&31);}}
    uint32_t chk=1;const uint32_t gen[5]={0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3};
    const uint8_t prefix[]={3,3,3,0,9,14,10}; /* expanded HRP "inj" */
    for(unsigned i=0;i<7+32+6;++i){uint8_t v=i<7?prefix[i]:i<39?words[i-7]:0;uint32_t top=chk>>25;chk=((chk&0x1ffffff)<<5)^v;for(unsigned j=0;j<5;++j)if((top>>j)&1)chk^=gen[j];}
    chk^=1;for(unsigned i=0;i<6;++i)words[32+i]=(uint8_t)((chk>>(5*(5-i)))&31);
    const char *alphabet="qpzry9x8gf2tvdw0s3jn54khce6mua7l";
    memcpy(inj,"inj1",4);for(unsigned i=0;i<38;++i)inj[4+i]=alphabet[words[i]];inj[42]=0;return true;
}
