#include "agentos_model.h"
#include <assert.h>
#include <stdio.h>
int main(void)
{
    agentos_preferences_t p;
    agentos_defaults(&p);
    assert(agentos_valid(&p));
    assert(agentos_move(&p, 0, 11));
    assert(p.order[0] == 1 && p.order[11] == 0);
    assert(agentos_move(&p, 11, 0));
    for (unsigned i = 0; i < AGENTOS_APPS; ++i) assert(p.order[i] == i);
    assert(!agentos_move(&p, 0, 12));
    assert(!agentos_move(&p, 4, 4));
    for (unsigned page = 0; page < 2; ++page)
        for (unsigned i = 0; i < 6; ++i)
            assert(agentos_slot(92 + (i % 2) * 134, 130 + (i / 2) * 111, page) == (int)(page * 6 + i));
    assert(agentos_slot(150, 130, 0) == -1);
    assert(agentos_slot(92, 500, 0) == -1);
    assert(agentos_slot(92, 130, 2) == -1);
    p.order[3] = p.order[2]; assert(!agentos_valid(&p));
    agentos_defaults(&p); p.wallpaper = 7; assert(!agentos_valid(&p));
    agentos_defaults(&p); p.magic = 0; assert(!agentos_valid(&p));
    puts("PASS: preference validation, stable insertion, cross-page order, touch hitboxes");
}
