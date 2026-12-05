#include <assert.h>
#include <stdio.h>
#include "../agentos/src/agentos_main.c"
/* Match the weak no-op hooks in TuyaOpen lv_vendor.c. */
void lvMsgHandle(void) {}
void lvMsgEventReg(lv_obj_t *obj,lv_event_code_t code) {(void)obj;(void)code;}
void lvMsgEventDel(lv_obj_t *obj) {(void)obj;}
static uint32_t host_tick;
static unsigned flush_count;
static lv_point_t pointer;
static bool pressed;
static void read_pointer(lv_indev_t *input,lv_indev_data_t *data){(void)input;data->point=pointer;data->state=pressed?LV_INDEV_STATE_PRESSED:LV_INDEV_STATE_RELEASED;}
static uint32_t ticks(void){return host_tick;}
static uint8_t framebuffer[320*480*4];
static void flush(lv_display_t *display,const lv_area_t *area,uint8_t *pixels)
{
    (void)area;flush_count++;
    if(pixels!=framebuffer) memcpy(framebuffer,pixels,sizeof(framebuffer));
    lv_display_flush_ready(display);
}
static void advance(unsigned ms)
{
    for(unsigned i=0;i<ms;i+=10){host_tick+=10;lv_timer_handler();}
    lv_obj_invalidate(lv_screen_active());lv_refr_now(NULL);
}
static void snapshot(const char *name)
{
    char path[1024];const char *out=getenv("AGENTOS_FRAME_DIR");if(!out)out="/tmp";
    snprintf(path,sizeof(path),"%s/agentos-%s.bgra",out,name);
    FILE *f=fopen(path,"wb");assert(f);fwrite(framebuffer,1,sizeof(framebuffer),f);fclose(f);
}
int main(void)
{
    lv_init();lv_tick_set_cb(ticks);
    lv_display_t *display=lv_display_create(320,480);
    lv_display_set_color_format(display,LV_COLOR_FORMAT_ARGB8888);
    lv_display_set_buffers(display,framebuffer,NULL,sizeof(framebuffer),LV_DISPLAY_RENDER_MODE_FULL);
    lv_display_set_flush_cb(display,flush);
    lv_indev_t *input=lv_indev_create();lv_indev_set_type(input,LV_INDEV_TYPE_POINTER);lv_indev_set_read_cb(input,read_pointer);lv_indev_set_display(input,display);
    restore_preferences();assert(agentos_set_carrier(&prefs,"Old Carrier"));save_preferences();start_ui();advance(400);snapshot("boot");
    advance(4000);assert(home&&apps_view);for(unsigned i=0;i<AGENTOS_PAGES;i++){lv_area_t a;lv_obj_get_coords(page_tiles[i],&a);printf("tile %u (%d,%d)-(%d,%d), x=%d scroll=%d\n",i,(int)a.x1,(int)a.y1,(int)a.x2,(int)a.y2,(int)lv_obj_get_x(page_tiles[i]),(int)lv_obj_get_scroll_x(tiles));}snapshot("home");
    prefs.wallpaper=1;apply_background();assert(lv_obj_has_flag(home_wallpaper,LV_OBJ_FLAG_HIDDEN));
    prefs.wallpaper=0;apply_background();assert(!lv_obj_has_flag(home_wallpaper,LV_OBJ_FLAG_HIDDEN));
    advance(100);
    unsigned idle_start=flush_count;
    for(unsigned i=0;i<100;i++){host_tick+=10;lv_timer_handler();}
    assert(flush_count==idle_start);
    puts("PASS: idle home has zero redraws over 1 simulated second.");
    set_page(1);advance(100);snapshot("page2");
    set_page(2);advance(100);snapshot("page3");assert(page==2);
    set_page(3);assert(page==2);
    open_app(11);advance(100);snapshot("pairing");
    open_app(2);advance(100);snapshot("receive-empty");
    assert(agentos_set_receive_address("0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"));
    advance(100);snapshot("receive");snapshot("receive-inj");
    assert(!receive_show_evm);
    assert(!strcmp(lv_label_get_text(lv_obj_get_child(receive_toggle_button,0)),"Show EVM"));
    pointer=(lv_point_t){160,420};pressed=true;advance(60);pressed=false;advance(100);
    assert(receive_show_evm);snapshot("receive-evm");
    assert(!strcmp(lv_label_get_text(lv_obj_get_child(receive_toggle_button,0)),"Show INJ"));
    pointer=(lv_point_t){160,420};pressed=true;advance(60);pressed=false;advance(100);
    assert(!receive_show_evm);snapshot("receive-inj-again");
    for(unsigned i=0;i<20;++i){open_app(0);open_app(2);}advance(100);
    assert(agentos_set_receive_address(NULL));advance(100);assert(!receive_evm[0]);
    open_app(15);advance(100);snapshot("settings");
    assert(!strcmp(lv_label_get_text(status_label),"Safe Mode"));
    save_preferences();agentos_defaults(&prefs);restore_preferences();
    open_app(0);advance(100);snapshot("wallet");
    open_app(1);advance(100);snapshot("send");
    show_home();set_page(0);advance(100);
    pointer=(lv_point_t){86,100};pressed=true;advance(700);assert(editing&&dragging);
    pointer=(lv_point_t){234,100};advance(100);pressed=false;advance(100);assert(prefs.order[0]==1&&prefs.order[1]==0);
    snapshot("editing");
    set_editing(false);set_page(0);advance(100);pointer=(lv_point_t){86,100};pressed=true;advance(700);
    pointer=(lv_point_t){310,100};advance(850);assert(page==1);
    pointer=(lv_point_t){86,100};advance(100);pressed=false;advance(100);assert(prefs.order[6]==1);
    set_editing(false);set_page(1);advance(100);
    unsigned moved_id=prefs.order[6];pointer=(lv_point_t){86,100};pressed=true;advance(700);
    pointer=(lv_point_t){310,100};advance(850);assert(page==2);
    advance(700);assert(page==2);advance(700);assert(page==2);
    pointer=(lv_point_t){234,100};advance(100);pressed=false;advance(100);
    assert(prefs.order[13]==moved_id && agentos_valid(&prefs));
    set_editing(false);set_page(0);advance(100);
    pointer=(lv_point_t){260,410};pressed=true;advance(50);
    for(int x=240;x>=40;x-=20){pointer.x=x;advance(30);}
    pressed=false;advance(600);assert(page==1);
    puts("PASS: three-page edge bounds, cross-page insertion and native horizontal swipe.");
    puts("PASS: native pointer long-press drag, stable reorder and edge-paged drag.");
    puts("PASS: real LVGL boot, three pages, settings, wallet, send, edit mode rendered to host framebuffer.");
    lv_deinit();return 0;
}
