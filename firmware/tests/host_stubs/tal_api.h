#pragma once
#include <stdint.h>
#include <stdbool.h>
#include <stdlib.h>
typedef int OPERATE_RET;
typedef void *THREAD_HANDLE;
typedef struct { unsigned stackDepth; int priority; const char *thrdname; } THREAD_CFG_T;
typedef struct { const char *seed; const char *key; } tal_kv_cfg_t;
typedef void (*TAL_LOG_OUTPUT_CB)(const char *);
#define OPRT_OK 0
#define TAL_LOG_LEVEL_NOTICE 0
#define THREAD_PRIO_1 1
#define PROJECT_VERSION "host-check"
#define PR_NOTICE(...) ((void)0)
#define PR_ERR(...) ((void)0)
static inline void tal_log_init(int a,int b,TAL_LOG_OUTPUT_CB c){(void)a;(void)b;(void)c;}
static inline int tal_kv_init(tal_kv_cfg_t *a){(void)a;return -1;}
static inline int tal_kv_get(const char*a,uint8_t**b,size_t*c){(void)a;(void)b;(void)c;return -1;}
static inline int tal_kv_set(const char*a,const uint8_t*b,size_t c){(void)a;(void)b;(void)c;return -1;}
static inline int tal_kv_free(uint8_t*p){free(p);return 0;}
static inline void tal_thread_delete(THREAD_HANDLE a){(void)a;}
static inline int tal_thread_create_and_start(THREAD_HANDLE *a,void*b,void*c,void(*d)(void*),void*e,THREAD_CFG_T*f){(void)a;(void)b;(void)c;(void)d;(void)e;(void)f;return 0;}
