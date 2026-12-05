#pragma once
#include <stdint.h>
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>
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
/* A restart-stable in-memory preference store for host integration tests. */
static uint8_t host_kv_data[128];static size_t host_kv_length;
static inline int tal_kv_init(tal_kv_cfg_t *a){(void)a;return 0;}
static inline int tal_kv_get(const char*a,uint8_t**b,size_t*c){if(strcmp(a,"agentos_ui_v2")||!host_kv_length)return -1;*b=malloc(host_kv_length);if(!*b)return -1;memcpy(*b,host_kv_data,host_kv_length);*c=host_kv_length;return 0;}
static inline int tal_kv_set(const char*a,const uint8_t*b,size_t c){if(strcmp(a,"agentos_ui_v2")||c>sizeof(host_kv_data))return -1;memcpy(host_kv_data,b,c);host_kv_length=c;return 0;}
static inline int tal_kv_free(uint8_t*p){free(p);return 0;}
static inline void tal_thread_delete(THREAD_HANDLE a){(void)a;}
static inline int tal_thread_create_and_start(THREAD_HANDLE *a,void*b,void*c,void(*d)(void*),void*e,THREAD_CFG_T*f){(void)a;(void)b;(void)c;(void)d;(void)e;(void)f;return 0;}
