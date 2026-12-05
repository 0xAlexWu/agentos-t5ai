#include "agentos_model.h"
#include <assert.h>
#include <stdio.h>
#include <string.h>
#include "agentos_address.h"
int main(void)
{
    agentos_preferences_t p;
    agentos_defaults(&p);
    assert(agentos_valid(&p));
    assert(p.wallpaper == 1);
    assert(agentos_move(&p, 0, 15));
    assert(p.order[0] == 1 && p.order[15] == 0);
    assert(agentos_move(&p, 15, 0));
    for (unsigned i = 0; i < AGENTOS_APPS; ++i) assert(p.order[i] == i);
    assert(!agentos_move(&p, 0, 16));
    assert(!agentos_move(&p, 4, 4));
    for (unsigned page = 0; page < AGENTOS_PAGES; ++page)
        for (unsigned i = 0; i < AGENTOS_PAGE_APPS && page*AGENTOS_PAGE_APPS+i<AGENTOS_APPS; ++i)
            assert(agentos_slot(86 + (i % 2) * 148, 100 + (i / 2) * 120, page) == (int)(page * AGENTOS_PAGE_APPS + i));
    assert(agentos_slot(160, 130, 0) == -1);
    assert(agentos_slot(92, 500, 0) == -1);
    assert(agentos_slot(92, 130, AGENTOS_PAGES) == -1);
    assert(agentos_slot(86,340,2)==-1); /* Empty cells on the last page. */
    p.order[3] = p.order[2]; assert(!agentos_valid(&p));
    agentos_defaults(&p); p.wallpaper = 7; assert(!agentos_valid(&p));
    agentos_defaults(&p); p.magic = 0; assert(!agentos_valid(&p));
    agentos_defaults(&p); assert(!strcmp(p.carrier,"Ninjas"));
    assert(agentos_set_carrier(&p,"  Ninja Lab  "));assert(!strcmp(p.carrier,"Ninja Lab"));
    assert(!agentos_set_carrier(&p," "));assert(!agentos_set_carrier(&p,"01234567890123456"));
    assert(!agentos_set_carrier(&p,"bad\nlabel"));
    memset(p.carrier,'A',sizeof(p.carrier));assert(!agentos_valid(&p));
    struct {uint32_t magic;uint8_t order[12],wallpaper,reserved[3];} old={.magic=0x41474f31u,.wallpaper=3};
    for(unsigned i=0;i<12;++i)old.order[i]=11-i;
    assert(agentos_migrate_v1(&p,&old,sizeof(old)));assert(agentos_valid(&p));
    assert(p.wallpaper==3 && p.order[0]==15 && p.order[2]==14 && !strcmp(p.carrier,"Ninjas"));
    old.order[1]=old.order[0];assert(!agentos_migrate_v1(&p,&old,sizeof(old)));
    char inj[43];
    assert(agentos_injective_address("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",inj));
    printf("Address fixture: %s\n",inj);
    assert(!agentos_injective_address("0x0000000000000000000000000000000000000000",inj));
    assert(!agentos_injective_address("0xG39Fd6e51aad88F6F4ce6aB8827279cffFb92266",inj));
    puts("PASS: preference validation, stable insertion, cross-page order, touch hitboxes");
}
