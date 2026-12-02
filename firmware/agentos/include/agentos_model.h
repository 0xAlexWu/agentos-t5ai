#ifndef AGENTOS_MODEL_H
#define AGENTOS_MODEL_H
#include <stdbool.h>
#include <stdint.h>
#define AGENTOS_APPS 12
#define AGENTOS_WALLPAPERS 7
#define AGENTOS_PREF_MAGIC 0x41474f31u
typedef struct {
    uint32_t magic;
    uint8_t order[AGENTOS_APPS];
    uint8_t wallpaper;
    uint8_t reserved[3];
} agentos_preferences_t;
void agentos_defaults(agentos_preferences_t *prefs);
bool agentos_valid(const agentos_preferences_t *prefs);
bool agentos_move(agentos_preferences_t *prefs, unsigned from, unsigned to);
int agentos_slot(int x, int y, unsigned page);
extern const char *const agentos_names[AGENTOS_APPS];
#endif
