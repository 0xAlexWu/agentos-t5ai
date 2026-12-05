#include "agentos_model.h"
#include <string.h>
const char *const agentos_names[AGENTOS_APPS] = {
    "Assets", "Send", "Receive", "History", "Swap", "Stake",
    "Snowflake", "Address Book", "Multisig", "Security", "Network", "Pairing",
    "Pay", "Scan", "NFC", "Settings"
};
void agentos_defaults(agentos_preferences_t *p)
{
    memset(p, 0, sizeof(*p));
    p->magic = AGENTOS_PREF_MAGIC;
    p->wallpaper = 1; /* Dark by default; explicit saved preferences still win. */
    strcpy(p->carrier, "Ninjas");
    for (unsigned i = 0; i < AGENTOS_APPS; ++i) p->order[i] = i;
}
bool agentos_valid(const agentos_preferences_t *p)
{
    if (!p || p->magic != AGENTOS_PREF_MAGIC || p->wallpaper >= AGENTOS_WALLPAPERS) return false;
    if (!memchr(p->carrier, 0, sizeof(p->carrier)) || !p->carrier[0]) return false;
    for (const char *c = p->carrier; *c; ++c) if (*c < 32 || *c > 126) return false;
    unsigned seen = 0;
    for (unsigned i = 0; i < AGENTOS_APPS; ++i) {
        if (p->order[i] >= AGENTOS_APPS || (seen & (1u << p->order[i]))) return false;
        seen |= 1u << p->order[i];
    }
    return true;
}
bool agentos_move(agentos_preferences_t *p, unsigned from, unsigned to)
{
    if (!agentos_valid(p) || from >= AGENTOS_APPS || to >= AGENTOS_APPS || from == to) return false;
    uint8_t id = p->order[from];
    if (from < to) memmove(&p->order[from], &p->order[from + 1], to - from);
    else memmove(&p->order[to + 1], &p->order[to], from - to);
    p->order[to] = id;
    return true;
}
int agentos_slot(int x, int y, unsigned page)
{
    if (page >= AGENTOS_PAGES) return -1;
    for (unsigned i = 0; i < AGENTOS_PAGE_APPS && page * AGENTOS_PAGE_APPS + i < AGENTOS_APPS; ++i) {
        int left = 42 + (int)(i % 2) * 148;
        int top = 60 + (int)(i / 2) * 120;
        if (x >= left && x < left + 88 && y >= top && y < top + 110) return (int)(page * AGENTOS_PAGE_APPS + i);
    }
    return -1;
}

bool agentos_set_carrier(agentos_preferences_t *p, const char *name)
{
    if (!p || !name) return false;
    size_t n = strlen(name);
    while (n && name[0] == ' ') { ++name; --n; }
    while (n && name[n-1] == ' ') --n;
    if (!n || n > AGENTOS_CARRIER_MAX) return false;
    for (size_t i=0;i<n;++i) if (name[i]<32 || name[i]>126) return false;
    memset(p->carrier,0,sizeof(p->carrier)); memcpy(p->carrier,name,n);
    return true;
}
bool agentos_migrate_v1(agentos_preferences_t *p, const void *data, unsigned length)
{
    /* v1 stored only layout and wallpaper, never wallet data. */
    struct { uint32_t magic; uint8_t order[12], wallpaper, reserved[3]; } old;
    if (!p || !data || length!=sizeof(old)) return false;
    memcpy(&old,data,sizeof(old));
    if (old.magic!=0x41474f31u || old.wallpaper>=AGENTOS_WALLPAPERS) return false;
    const uint8_t map[12]={0,1,2,3,4,5,6,7,8,14,11,15};
    unsigned seen=0;
    for(unsigned i=0;i<12;++i) {
        if(old.order[i]>=12 || (seen & (1u<<old.order[i]))) return false;
        seen|=1u<<old.order[i];
    }
    agentos_defaults(p); p->wallpaper=old.wallpaper; seen=0;
    for(unsigned i=0;i<12;++i) { p->order[i]=map[old.order[i]]; seen|=1u<<p->order[i]; }
    unsigned slot=12;
    for(unsigned i=0;i<AGENTOS_APPS;++i) if(!(seen&(1u<<i))) p->order[slot++]=(uint8_t)i;
    return agentos_valid(p);
}
