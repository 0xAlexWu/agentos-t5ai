#ifndef AGENTOS_MODEL_H
#define AGENTOS_MODEL_H
#include <stdbool.h>
#include <stdint.h>
#define AGENTOS_APPS 16
#define AGENTOS_PAGES 3
#define AGENTOS_PAGE_APPS 6
#define AGENTOS_CARRIER_MAX 16
#define AGENTOS_WALLPAPERS 7
#define AGENTOS_PREF_MAGIC 0x41474f32u
typedef struct {
    uint32_t magic;
    uint8_t order[AGENTOS_APPS];
    uint8_t wallpaper;
    /* Retained for v2 KV compatibility; the UI banner is fixed Safe Mode. */
    char carrier[AGENTOS_CARRIER_MAX + 1];
    uint8_t reserved[2];
} agentos_preferences_t;
bool agentos_set_carrier(agentos_preferences_t *prefs, const char *name);
bool agentos_migrate_v1(agentos_preferences_t *prefs, const void *data, unsigned length);
void agentos_defaults(agentos_preferences_t *prefs);
bool agentos_valid(const agentos_preferences_t *prefs);
bool agentos_move(agentos_preferences_t *prefs, unsigned from, unsigned to);
int agentos_slot(int x, int y, unsigned page);
extern const char *const agentos_names[AGENTOS_APPS];
#endif
