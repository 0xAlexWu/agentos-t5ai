#include "agentos_model.h"
#include <string.h>
const char *const agentos_names[AGENTOS_APPS] = {
    "Wallet", "Send", "Receive", "History", "Swap", "Stake",
    "NFT", "Assistant", "Apps", "NFC", "Drive", "Settings"
};
void agentos_defaults(agentos_preferences_t *p)
{
    memset(p, 0, sizeof(*p));
    p->magic = AGENTOS_PREF_MAGIC;
    for (unsigned i = 0; i < AGENTOS_APPS; ++i) p->order[i] = i;
}
bool agentos_valid(const agentos_preferences_t *p)
{
    if (!p || p->magic != AGENTOS_PREF_MAGIC || p->wallpaper >= AGENTOS_WALLPAPERS) return false;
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
    if (page > 1) return -1;
    for (unsigned i = 0; i < 6; ++i) {
        int left = 54 + (int)(i % 2) * 134;
        int top = 92 + (int)(i / 2) * 111;
        if (x >= left && x < left + 76 && y >= top && y < top + 98) return (int)(page * 6 + i);
    }
    return -1;
}
