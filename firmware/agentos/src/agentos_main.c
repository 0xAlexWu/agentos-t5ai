#include <stdio.h>
#include <string.h>
#include "tal_api.h"
#include "tkl_output.h"
#include "board_com_api.h"
#include "lvgl.h"
#include "lv_vendor.h"
#include "agentos_art.h"
#include "agentos_model.h"
#include "agentos_address.h"
#include "agentos_receive.h"
#include "src/libs/qrcode/qrcodegen.h"

/* Offline UI prototype. No credentials, key storage, signing or network calls. */
#define PREF_KEY "agentos_ui_v2"
static THREAD_HANDLE app_thread;
static agentos_preferences_t prefs;
static bool kv_ready;
static lv_obj_t *home_wallpaper;
static lv_obj_t *home, *apps_view, *body, *title, *tiles, *page_tiles[AGENTOS_PAGES], *dots[AGENTOS_PAGES], *done, *edit_hint;
static lv_obj_t *ghost, *icon_buttons[AGENTOS_APPS], *wallpaper_buttons[7];
static lv_obj_t *boot_bar, *boot_label, *boot_percent, *amount_input, *address_input, *keyboard;
static lv_obj_t *carrier_label, *carrier_input;
static char receive_evm[43], receive_inj[43];
static uint32_t qr_pixels[2][(_LV_DRAW_BUF_SIZE(128,128,LV_COLOR_FORMAT_I1)+11)/4];
static unsigned page, progress;
static bool editing, dragging;
static int selected = -1, edge_direction;
static uint32_t edge_started;
static const uint32_t backgrounds[7] = {0xeff1f3,0x090611,0x171321,0x0a1021,0x102037,0x29191e,0x16181b};
static const char *const wallpaper_names[7] = {"Waterdrops","Prism","Midnight","Aurora","Ocean","Ember","Graphite"};
static void build_home(void);
static void open_app(unsigned id);
static void set_editing(bool value);

static void flat(lv_obj_t *obj)
{
    lv_obj_remove_style_all(obj);
    lv_obj_set_style_text_font(obj, &lv_font_montserrat_14, 0);
    lv_obj_set_style_text_color(obj, lv_color_hex(prefs.wallpaper==0?0x20272d:0xeeeaf6), 0);
    lv_obj_remove_flag(obj, LV_OBJ_FLAG_SCROLLABLE);
}
static lv_obj_t *label(lv_obj_t *parent, const char *text, int x, int y, int width, const lv_font_t *font)
{
    lv_obj_t *obj = lv_label_create(parent);
    lv_label_set_text(obj, text);
    lv_obj_set_pos(obj, x, y);
    if (width > 0) lv_obj_set_width(obj, width);
    lv_obj_set_style_text_font(obj, font, 0);
    return obj;
}
static void glass(lv_obj_t *obj)
{
    lv_obj_set_style_bg_color(obj, lv_color_hex(prefs.wallpaper==0?0xffffff:0x25252f), 0);
    lv_obj_set_style_bg_opa(obj, LV_OPA_COVER, 0);
    lv_obj_set_style_bg_grad_color(obj, lv_color_hex(prefs.wallpaper==0?0xe5e8ec:0x191920), 0);
    lv_obj_set_style_bg_grad_dir(obj, LV_GRAD_DIR_VER, 0);
    lv_obj_set_style_border_color(obj, lv_color_hex(0xc4bfd5), 0);
    lv_obj_set_style_border_opa(obj, 75, 0);
    lv_obj_set_style_border_width(obj, 1, 0);
    lv_obj_set_style_radius(obj, 12, 0);
    lv_obj_set_style_shadow_color(obj, lv_color_black(), 0);
    lv_obj_set_style_shadow_opa(obj, 90, 0);
    lv_obj_set_style_shadow_width(obj, 0, 0); /* Static art carries depth; avoid software shadow redraw. */
}
static lv_obj_t *button(lv_obj_t *parent, const char *text, int x, int y, int width, lv_event_cb_t cb, void *data)
{
    lv_obj_t *obj = lv_button_create(parent);
    flat(obj); glass(obj);
    lv_obj_set_pos(obj, x, y); lv_obj_set_size(obj, width, 38);
    lv_obj_t *caption = label(obj, text, 0, 0, width - 8, &lv_font_montserrat_12);
    lv_obj_set_style_text_align(caption, LV_TEXT_ALIGN_CENTER, 0);
    lv_obj_center(caption);
    if (cb) lv_obj_add_event_cb(obj, cb, LV_EVENT_CLICKED, data);
    return obj;
}
static void save_preferences(void)
{
    if (kv_ready && tal_kv_set(PREF_KEY, (const uint8_t *)&prefs, sizeof(prefs)) != OPRT_OK)
        PR_ERR("AgentOS preference write failed");
}
static void restore_preferences(void)
{
    agentos_defaults(&prefs);
    /* Official TuyaOpen sample KV configuration; only our own key is written. */
    kv_ready = tal_kv_init(&(tal_kv_cfg_t){.seed="vmlkasdh93dlvlcy",.key="dflfuap134ddlduq"}) == OPRT_OK;
    if (!kv_ready) { PR_ERR("AgentOS preferences unavailable; using RAM defaults"); return; }
    uint8_t *data = NULL; size_t length = 0;
    if (tal_kv_get(PREF_KEY, &data, &length) == OPRT_OK) {
        if (length == sizeof(prefs)) {
            agentos_preferences_t stored; memcpy(&stored, data, sizeof(stored));
            if (agentos_valid(&stored)) { prefs = stored; tal_kv_free(data); return; }
        }
        if (data) tal_kv_free(data);
    }
    data=NULL; length=0;
    if(tal_kv_get("agentos_ui_v1",&data,&length)==OPRT_OK) {
        if(agentos_migrate_v1(&prefs,data,(unsigned)length)) save_preferences();
        if(data) tal_kv_free(data);
    }
}
static void apply_background(void)
{
    lv_obj_set_style_bg_color(lv_screen_active(), lv_color_hex(backgrounds[prefs.wallpaper]), 0);
    lv_obj_set_style_bg_opa(lv_screen_active(), LV_OPA_COVER, 0);
    if(home && home_wallpaper) {
        if(prefs.wallpaper==0)lv_obj_remove_flag(home_wallpaper,LV_OBJ_FLAG_HIDDEN);
        else lv_obj_add_flag(home_wallpaper,LV_OBJ_FLAG_HIDDEN);
        lv_obj_set_style_text_color(home,lv_color_hex(prefs.wallpaper==0?0x20272d:0xeeeaf6),0);
        for(unsigned i=0;i<AGENTOS_APPS;i++)if(icon_buttons[i]) {
            lv_obj_set_style_bg_color(icon_buttons[i],lv_color_hex(0x494452),0);
            lv_obj_set_style_bg_opa(icon_buttons[i],0,0);
            lv_obj_t *caption=lv_obj_get_child(icon_buttons[i],1);
            if(caption)lv_obj_set_style_text_color(caption,lv_color_hex(prefs.wallpaper==0?0x20272d:0xeeeaf6),0);
        }
        for(unsigned i=0;i<AGENTOS_PAGES;i++)if(dots[i])lv_obj_set_style_bg_color(dots[i],lv_color_hex(prefs.wallpaper==0?0x36393f:0xffffff),0);
    }

}
static void show_home(void)
{
    set_editing(false);
    lv_obj_add_flag(apps_view, LV_OBJ_FLAG_HIDDEN);
    lv_obj_remove_flag(home, LV_OBJ_FLAG_HIDDEN);
}
static void home_event(lv_event_t *e) { (void)e; show_home(); }
static void set_page(unsigned next)
{
    if (next >= AGENTOS_PAGES) return;
    page = next;
    lv_obj_set_tile_id(tiles, page, 0, LV_ANIM_OFF);
    for (unsigned i=0;i<AGENTOS_PAGES;++i) lv_obj_set_style_bg_opa(dots[i], i==page?220:50, 0);
}
static void page_event(lv_event_t *e) { set_page((unsigned)(uintptr_t)lv_event_get_user_data(e)); }
static void scroll_event(lv_event_t *e)
{
    (void)e;
    lv_obj_t *active = lv_tileview_get_tile_active(tiles);
    for(unsigned p=0;p<AGENTOS_PAGES;++p) if(active==page_tiles[p]) { page=p; break; }
    for (unsigned i=0;i<AGENTOS_PAGES;++i) lv_obj_set_style_bg_opa(dots[i], i==page?220:50, 0);
}
static void stop_ghost(void)
{
    if (ghost) { lv_obj_delete(ghost); ghost = NULL; }
    dragging = false; edge_direction=0;
}
static void set_editing(bool value)
{
    editing=value; selected=-1; stop_ghost();
    if (!done) return;
    if (value) {
        lv_obj_remove_flag(done, LV_OBJ_FLAG_HIDDEN); lv_obj_remove_flag(edit_hint, LV_OBJ_FLAG_HIDDEN);
        lv_obj_remove_flag(tiles, LV_OBJ_FLAG_SCROLLABLE);
    } else {
        lv_obj_add_flag(done, LV_OBJ_FLAG_HIDDEN); lv_obj_add_flag(edit_hint, LV_OBJ_FLAG_HIDDEN);
        lv_obj_add_flag(tiles, LV_OBJ_FLAG_SCROLLABLE);
    }
    for(unsigned i=0;i<AGENTOS_APPS;++i) if(icon_buttons[i])
        lv_obj_set_style_outline_width(icon_buttons[i], value?1:0, 0);
}
static void done_event(lv_event_t *e) { (void)e; set_editing(false); }
static void rebuild(void *unused) { (void)unused; build_home(); }
static void icon_event(lv_event_t *e)
{
    unsigned slot=(unsigned)(uintptr_t)lv_event_get_user_data(e);
    lv_event_code_t code=lv_event_get_code(e);
    lv_indev_t *input=lv_indev_active(); lv_point_t point={0};
    if(input) lv_indev_get_point(input,&point);
    if(code==LV_EVENT_LONG_PRESSED) {
        set_editing(true); selected=(int)slot; dragging=true;
        ghost=lv_image_create(lv_screen_active());
        lv_image_set_src(ghost,agentos_icons[prefs.order[slot]]);

        lv_obj_set_style_opa(ghost,210,0); lv_obj_remove_flag(ghost,LV_OBJ_FLAG_CLICKABLE);
        lv_obj_set_pos(ghost,point.x-50,point.y-50);
        return;
    }
    if(code==LV_EVENT_PRESSING && dragging && ghost) {
        lv_obj_set_pos(ghost,point.x-50,point.y-50);
        int dir=point.x<27?-1:point.x>293?1:0;
        if(dir!=edge_direction) { edge_direction=dir; edge_started=lv_tick_get(); }
        if(dir && lv_tick_elaps(edge_started)>650) {
            if(dir<0 && page>0) set_page(page-1);
            else if(dir>0 && page+1<AGENTOS_PAGES) set_page(page+1);
            edge_started=lv_tick_get();
        }
        return;
    }
    if(code==LV_EVENT_PRESS_LOST && dragging) { selected=-1;stop_ghost();return; }
    if(code==LV_EVENT_RELEASED && dragging) {
        int target=agentos_slot(point.x,point.y,page);
        bool moved=selected>=0 && target>=0 && agentos_move(&prefs,(unsigned)selected,(unsigned)target);
        selected=-1; stop_ghost();
        if(moved) { save_preferences(); lv_async_call(rebuild,NULL); }
        return;
    }
    if(code!=LV_EVENT_SHORT_CLICKED) return;
    if(!editing) { open_app(prefs.order[slot]); return; }
    if(selected<0) {
        selected=(int)slot;
        lv_obj_set_style_outline_color(icon_buttons[slot],lv_color_white(),0);
        lv_obj_set_style_outline_width(icon_buttons[slot],2,0);
    } else {
        bool moved=agentos_move(&prefs,(unsigned)selected,slot); selected=-1;
        if(moved) save_preferences();
        lv_async_call(rebuild,NULL);
    }
}
static void build_home(void)
{
    bool was_editing=editing;
    for(unsigned p=0;p<AGENTOS_PAGES;++p) {
        lv_obj_clean(page_tiles[p]);
        for(unsigned i=0;i<AGENTOS_PAGE_APPS;++i) {
            unsigned slot=p*AGENTOS_PAGE_APPS+i,id=prefs.order[slot];
            lv_obj_t *obj=lv_button_create(page_tiles[p]); flat(obj);
            lv_obj_add_flag(obj,LV_OBJ_FLAG_PRESS_LOCK);
            lv_obj_remove_flag(obj,LV_OBJ_FLAG_SCROLL_ON_FOCUS);
            lv_obj_set_pos(obj,36+(i%2)*148, 12+(i/2)*160);
            lv_obj_set_size(obj,100,128);
            lv_obj_set_style_outline_color(obj,lv_color_hex(0x817b94),0);
            lv_obj_set_style_outline_pad(obj,3,0); lv_obj_set_style_radius(obj,15,0);
            lv_obj_t *image=lv_image_create(obj); lv_image_set_src(image,agentos_icons[id]);

            lv_obj_remove_flag(image,LV_OBJ_FLAG_CLICKABLE);
            lv_obj_t *caption=label(obj,agentos_names[id],-16,109,132,&lv_font_montserrat_12);
            lv_obj_set_style_text_align(caption,LV_TEXT_ALIGN_CENTER,0);
            if(prefs.wallpaper==0) {
                lv_obj_set_style_bg_color(obj,lv_color_hex(0x494452),0);
                lv_obj_set_style_bg_opa(obj,0,0);
                lv_obj_set_style_text_color(caption,lv_color_hex(0x20272d),0);
            }
            lv_obj_add_event_cb(obj,icon_event,LV_EVENT_ALL,(void *)(uintptr_t)slot);
            icon_buttons[slot]=obj;
        }
    }
    set_page(page);set_editing(was_editing);
}
static void app_event(lv_event_t *e) { open_app((unsigned)(uintptr_t)lv_event_get_user_data(e)); }
static void demo_event(lv_event_t *e)
{
    (void)e;
    lv_obj_t *box=lv_msgbox_create(NULL);
    lv_msgbox_add_title(box,"Preview only");
    lv_msgbox_add_text(box,"This is an offline UI demonstration. No transaction, signature or network request was created.");
    lv_msgbox_add_close_button(box);
}
static void wallpaper_event(lv_event_t *e)
{
    prefs.wallpaper=(uint8_t)(uintptr_t)lv_event_get_user_data(e);
    apply_background();save_preferences();
    open_app(15); /* Rebuild Settings with the selected light/dark palette. */
}
static void edit_event(lv_event_t *e) { (void)e;show_home();set_editing(true); }
static void restart_event(lv_event_t *e);
static lv_obj_t *panel(const char *heading,const char *detail,int y)
{
    lv_obj_t *obj=lv_obj_create(body);flat(obj);glass(obj);
    lv_obj_set_pos(obj,0,y);lv_obj_set_size(obj,280,95);
    label(obj,heading,14,14,250,&lv_font_montserrat_16);
    lv_obj_t *desc=label(obj,detail,14,43,250,&lv_font_montserrat_12);
    lv_obj_set_style_text_color(desc,lv_color_hex(prefs.wallpaper==0?0x646b75:0xaaa9b7),0);
    return obj;
}
static void keyboard_event(lv_event_t *e)
{
    lv_obj_t *input=lv_event_get_target(e);
    if(lv_event_get_code(e)==LV_EVENT_FOCUSED) {
        lv_keyboard_set_textarea(keyboard,input);lv_obj_remove_flag(keyboard,LV_OBJ_FLAG_HIDDEN);
    }
}
static void keyboard_done(lv_event_t *e)
{
    (void)e;lv_obj_add_flag(keyboard,LV_OBJ_FLAG_HIDDEN);
}
static lv_obj_t *text_input(const char *placeholder,int y,bool numeric)
{
    lv_obj_t *input=lv_textarea_create(body);lv_obj_set_pos(input,0,y);lv_obj_set_size(input,280,43);
    lv_textarea_set_one_line(input,true);lv_textarea_set_placeholder_text(input,placeholder);
    lv_obj_set_style_text_font(input,&lv_font_montserrat_12,0);
    lv_obj_set_style_text_color(input,lv_color_hex(prefs.wallpaper==0?0x20272d:0xeeeaf6),0);glass(input);
    if(numeric) lv_textarea_set_accepted_chars(input,"0123456789.");
    lv_obj_add_event_cb(input,keyboard_event,LV_EVENT_FOCUSED,NULL);
    return input;
}
static void carrier_edit(lv_event_t *e);
static void carrier_save(lv_event_t *e)
{
    (void)e;
    if(agentos_set_carrier(&prefs,lv_textarea_get_text(carrier_input))) {
        lv_label_set_text(carrier_label,prefs.carrier);save_preferences();
        lv_obj_add_flag(keyboard,LV_OBJ_FLAG_HIDDEN);
        open_app(15);
    }
}
static void carrier_edit(lv_event_t *e)
{
    (void)e;lv_obj_clean(body);lv_obj_scroll_to_y(body,0,LV_ANIM_OFF);
    lv_label_set_text(title,"Customize Carrier");
    label(body,"Carrier name",0,24,280,&lv_font_montserrat_20);
    carrier_input=text_input("Carrier name",72,false);
    lv_textarea_set_max_length(carrier_input,AGENTOS_CARRIER_MAX);
    lv_textarea_set_accepted_chars(carrier_input,"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 ._-");
    lv_textarea_set_text(carrier_input,prefs.carrier);
    button(body,"Save",0,132,280,carrier_save,NULL);
    label(body,"Up to 16 characters. Default: Ninjas",0,183,280,&lv_font_montserrat_12);
    keyboard=lv_keyboard_create(body);lv_obj_set_size(keyboard,280,150);lv_obj_set_pos(keyboard,0,235);
    lv_keyboard_set_textarea(keyboard,carrier_input);
    lv_obj_add_event_cb(keyboard,keyboard_done,LV_EVENT_READY,NULL);
    lv_obj_add_event_cb(keyboard,keyboard_done,LV_EVENT_CANCEL,NULL);
}
static void legal_event(lv_event_t *e)
{
    (void)e;lv_obj_t *box=lv_msgbox_create(NULL);
    lv_msgbox_add_title(box,"Legal");
    lv_msgbox_add_text(box,"Development UI. No production wallet or signing is enabled. See repository LICENSE and third-party notices.");lv_msgbox_add_close_button(box);
}
static void licenses_event(lv_event_t *e)
{
    (void)e;lv_obj_t *box=lv_msgbox_create(NULL);
    lv_msgbox_add_title(box,"Open-source licenses");
    lv_msgbox_add_text(box,"LVGL and Project Nayuki QR generator: MIT. TuyaOpen: Apache-2.0. Full notices are provided in the source repository.");lv_msgbox_add_close_button(box);
}
static bool receive_qr(const char *address,unsigned col)
{
    uint8_t temp[qrcodegen_BUFFER_LEN_FOR_VERSION(3)],qr[qrcodegen_BUFFER_LEN_FOR_VERSION(3)];
    if(!qrcodegen_encodeText(address,temp,qr,qrcodegen_Ecc_MEDIUM,3,3,qrcodegen_Mask_AUTO,true))return false;
    /* Fixed monochrome buffers: both QR codes together use less than 5 KB.
     * Integer module pixels and >= 4-module white quiet zone survive small LCDs. */
    memset(qr_pixels[col],0,sizeof(qr_pixels[col]));
    lv_obj_t *canvas=lv_canvas_create(body);
    lv_canvas_set_buffer(canvas,qr_pixels[col],128,128,LV_COLOR_FORMAT_I1);
    lv_canvas_set_palette(canvas,0,lv_color32_make(255,255,255,255));
    lv_canvas_set_palette(canvas,1,lv_color32_make(0,0,0,255));
    int n=qrcodegen_getSize(qr),scale=128/(n+8),margin=(128-n*scale)/2;
    for(int y=0;y<n;++y)for(int x=0;x<n;++x)if(qrcodegen_getModule(qr,x,y))
        for(int dy=0;dy<scale;++dy)for(int dx=0;dx<scale;++dx)
            lv_canvas_set_px(canvas,margin+x*scale+dx,margin+y*scale+dy,lv_color_make(0,0,1),LV_OPA_COVER);
    lv_obj_set_pos(canvas,col*148,65);lv_obj_remove_flag(canvas,LV_OBJ_FLAG_CLICKABLE);
    lv_obj_t *caption=label(body,col?"EVM":"INJ",col*148,35,128,&lv_font_montserrat_16);
    lv_obj_set_style_text_align(caption,LV_TEXT_ALIGN_CENTER,0);
    lv_obj_t *value=label(body,address,col*148,207,132,&lv_font_montserrat_12);
    lv_label_set_long_mode(value,LV_LABEL_LONG_WRAP);
    return true;
}
static void render_receive(void)
{
    if(!receive_evm[0]) {
        panel("Receive","Connect an authorized wallet to show both INJ and EVM receiving QR codes.",35);return;
    }
    if(!receive_qr(receive_inj,0) || !receive_qr(receive_evm,1)) {
        lv_obj_clean(body);keyboard=NULL;panel("QR unavailable","Could not encode receiving addresses. Reconnect your wallet.",35);return;
    }
    label(body,"Same wallet / two address formats",0,312,280,&lv_font_montserrat_12);
}
bool agentos_set_receive_address(const char *evm_address)
{
    char inj[43];
    bool valid=!evm_address || agentos_injective_address(evm_address,inj);
    if(!valid)evm_address=NULL;
    if(evm_address){memcpy(receive_evm,evm_address,43);memcpy(receive_inj,inj,43);}
    else {receive_evm[0]=receive_inj[0]=0;}
    /* Update an already open Receive screen, including on disconnect. */
    if(apps_view && !lv_obj_has_flag(apps_view,LV_OBJ_FLAG_HIDDEN) && !strcmp(lv_label_get_text(title),"Receive"))open_app(2);
    return valid;
}
static void open_app(unsigned id)
{
    if(id>=AGENTOS_APPS)return;
    set_editing(false);lv_obj_add_flag(home,LV_OBJ_FLAG_HIDDEN);lv_obj_remove_flag(apps_view,LV_OBJ_FLAG_HIDDEN);
    lv_color_t fg=lv_color_hex(prefs.wallpaper==0?0x20272d:0xeeeaf6);
    lv_obj_set_style_bg_color(apps_view,lv_color_hex(prefs.wallpaper==0?0xf3f4f6:0x0c0c10),0);
    lv_obj_set_style_text_color(apps_view,fg,0);lv_obj_set_style_text_color(body,fg,0);
    lv_obj_t *back=lv_obj_get_child(apps_view,0);glass(back);lv_obj_set_style_text_color(back,fg,0);
    lv_label_set_text(title,agentos_names[id]);lv_obj_clean(body);
    lv_obj_scroll_to_y(body,0,LV_ANIM_OFF);
    keyboard=lv_keyboard_create(body);lv_obj_set_size(keyboard,280,150);lv_obj_set_pos(keyboard,0,230);
    lv_obj_add_flag(keyboard,LV_OBJ_FLAG_HIDDEN);
    lv_obj_add_event_cb(keyboard,keyboard_done,LV_EVENT_READY,NULL);
    lv_obj_add_event_cb(keyboard,keyboard_done,LV_EVENT_CANCEL,NULL);
    label(body,"OFFLINE PREVIEW",0,0,280,&lv_font_montserrat_12);
    switch(id) {
    case 0:
        label(body,"128.50 INJ",0,34,280,&lv_font_montserrat_24);
        label(body,"Demo account / Injective EVM",0,73,280,&lv_font_montserrat_12);
        button(body,"Send",0,110,134,app_event,(void *)1);
        button(body,"Receive",146,110,134,app_event,(void *)2);
        panel("Injective","128.50 INJ / sample balance",170);
        panel("USD Coin","860.00 USDC / sample balance",280);
        break;
    case 1:
        label(body,"Send INJ",0,35,280,&lv_font_montserrat_20);
        address_input=text_input("Recipient address (0x...)",80,false);
        amount_input=text_input("Amount",137,true);
        button(body,"Preview transfer",0,195,280,demo_event,NULL);
        label(body,"No keys, signatures or asset transfers.",0,245,280,&lv_font_montserrat_12);
        break;
    case 2:
        render_receive();
        break;
    case 3:
        panel("Received INJ","+12.00 INJ / sample record",35);
        panel("Sent USDC","-50.00 USDC / sample record",145);
        panel("Swapped INJ","+3.50 INJ / sample record",255);
        break;
    case 4: case 5:
        panel(id==4?"Swap tokens":"Staking",id==4?"Sample rate: 1 INJ = 10 USDC":"32.00 INJ staked / sample balance",35);
        amount_input=text_input("Amount in INJ",155,true);
        button(body,id==4?"Preview swap":"Preview staking",0,220,280,demo_event,NULL);
        break;
    case 6:
        panel("Cold Mode","Radio control requires native driver integration.",35);
        break;
    case 7:
        panel("Address Book","No contacts saved on this device.",35);
        break;
    case 8:
        panel("Multisig","Connect your INJ Pass vault to manage approvals.",35);
        break;
    case 9:
        panel("Security","Wallet encryption and signing are not connected in this UI build.",35);
        break;
    case 10:
        panel("Network","Wi-Fi and Bluetooth drivers are not connected to this UI build.",35);
        break;
    case 11:
        panel("Pair your phone","Open INJ Pass on your phone. Device pairing transport is not connected yet.",35);
        panel("Connection status","Not paired. No phone has been authorized.",145);
        break;
    case 12:
        panel("Pay","Connect a wallet and review a real payment request.",35);
        break;
    case 13:
        panel("Scan","Camera QR scanning requires hardware integration.",35);
        break;
    case 14:
        panel("NFC","NFC transport requires hardware integration.",35);
        break;
    case 15:
        label(body,"Wallpaper",0,30,280,&lv_font_montserrat_16);
        for(unsigned i=0;i<7;++i) {
            lv_obj_t *choice=button(body,wallpaper_names[i],(i%3)*95,65+(i/3)*51,88,wallpaper_event,(void *)(uintptr_t)i);
            wallpaper_buttons[i]=choice;
            lv_obj_set_style_bg_color(choice,lv_color_hex(backgrounds[i]),0);
            lv_obj_set_style_bg_opa(choice,LV_OPA_COVER,0);
            lv_obj_set_style_border_opa(choice,i==prefs.wallpaper?220:60,0);
        }
        button(body,"Edit Home Screen",0,233,280,edit_event,NULL);
        button(body,"Customize Carrier",0,290,280,carrier_edit,NULL);
        panel("About AgentOS","Version 0.2.0 development / T5AI V102",435);
        panel("Device","3.5 inch 320 x 480 / ILI9488 + GT1151 / 16 MB PSRAM",545);
        panel("Serial number","Unavailable until the board identity service is connected.",655);
        button(body,"Legal",0,765,134,legal_event,NULL);
        button(body,"Licenses",146,765,134,licenses_event,NULL);
        button(body,"Restart UI",0,820,280,restart_event,NULL);
        break;
    }
    if(keyboard)lv_obj_move_foreground(keyboard);
}
static void create_home(void)
{
    home=lv_obj_create(lv_screen_active());flat(home);lv_obj_set_size(home,320,480);
    home_wallpaper=lv_image_create(home);lv_image_set_src(home_wallpaper,&agentos_waterdrops);
    lv_obj_set_pos(home_wallpaper,0,0);lv_obj_remove_flag(home_wallpaper,LV_OBJ_FLAG_CLICKABLE);
    if(prefs.wallpaper!=0)lv_obj_add_flag(home_wallpaper,LV_OBJ_FLAG_HIDDEN);
    lv_obj_set_style_text_color(home,lv_color_hex(prefs.wallpaper==0?0x20272d:0xeeeaf6),0);
    /* No idle animation: memory capacity does not remove software blend cost. */
    carrier_label=label(home,prefs.carrier,18,14,150,&lv_font_montserrat_12);
    lv_label_set_long_mode(carrier_label,LV_LABEL_LONG_DOT);
    label(home,"DEMO",264,14,50,&lv_font_montserrat_12);
    label(home,"Hi ninjas",24,51,180,&lv_font_montserrat_20);
    lv_obj_t *ninja=lv_image_create(home);lv_image_set_src(ninja,&agentos_ninja);lv_obj_set_pos(ninja,131,51);
    done=button(home,"Done",245,44,60,done_event,NULL);lv_obj_set_height(done,29);
    edit_hint=label(home,"Drag apps. Hold at the edge to switch pages.",15,78,290,&lv_font_montserrat_12);
    lv_obj_set_style_text_font(edit_hint,&lv_font_montserrat_12,0);lv_obj_set_style_text_align(edit_hint,LV_TEXT_ALIGN_CENTER,0);
    tiles=lv_tileview_create(home);flat(tiles);lv_obj_set_pos(tiles,0,92);lv_obj_set_size(tiles,320,328);
    lv_obj_add_flag(tiles,LV_OBJ_FLAG_SCROLLABLE);lv_obj_set_scrollbar_mode(tiles,LV_SCROLLBAR_MODE_OFF);
    for(unsigned p=0;p<AGENTOS_PAGES;++p) {
        page_tiles[p]=lv_tileview_add_tile(tiles,p,0,(p?LV_DIR_LEFT:0)|(p+1<AGENTOS_PAGES?LV_DIR_RIGHT:0));flat(page_tiles[p]);
        lv_obj_set_size(page_tiles[p],320,328);
        lv_obj_set_pos(page_tiles[p],(int)p*320,0);
    }
    lv_obj_add_event_cb(tiles,scroll_event,LV_EVENT_SCROLL_END,NULL);
    for(unsigned p=0;p<AGENTOS_PAGES;++p) {
        lv_obj_t *hit=lv_button_create(home);flat(hit);lv_obj_set_pos(hit,104+p*28,432);lv_obj_set_size(hit,26,30);
        lv_obj_add_event_cb(hit,page_event,LV_EVENT_CLICKED,(void *)(uintptr_t)p);
        dots[p]=lv_obj_create(hit);flat(dots[p]);lv_obj_set_size(dots[p],5,5);lv_obj_set_style_radius(dots[p],LV_RADIUS_CIRCLE,0);
        lv_obj_set_style_bg_color(dots[p],prefs.wallpaper==0?lv_color_hex(0x36393f):lv_color_white(),0);lv_obj_center(dots[p]);
    }
    build_home();
    apps_view=lv_obj_create(lv_screen_active());flat(apps_view);lv_obj_set_size(apps_view,320,480);
    lv_obj_set_style_bg_color(apps_view,lv_color_hex(prefs.wallpaper==0?0xf3f4f6:0x0c0c10),0);lv_obj_set_style_bg_opa(apps_view,LV_OPA_COVER,0);
    button(apps_view,"Home",12,10,62,home_event,NULL);
    title=label(apps_view,"",86,21,218,&lv_font_montserrat_16);
    body=lv_obj_create(apps_view);flat(body);lv_obj_set_pos(body,20,69);lv_obj_set_size(body,280,397);
    lv_obj_add_flag(body,LV_OBJ_FLAG_SCROLLABLE);lv_obj_set_scroll_dir(body,LV_DIR_VER);lv_obj_set_scrollbar_mode(body,LV_SCROLLBAR_MODE_AUTO);
    lv_obj_add_flag(apps_view,LV_OBJ_FLAG_HIDDEN);
}
static void boot_tick(lv_timer_t *timer)
{
    progress+=2;
    lv_bar_set_value(boot_bar,(int)progress,LV_ANIM_OFF);
    char percent[8];snprintf(percent,sizeof(percent),"%u%%",progress);lv_label_set_text(boot_percent,percent);
    lv_label_set_text(boot_label,progress<30?"Initializing system":progress<60?"Loading wallet interface":progress<85?"Loading applications":"Preparing your home screen");
    if(progress>=100) {
        lv_timer_delete(timer);lv_obj_clean(lv_screen_active());
        memset(icon_buttons,0,sizeof(icon_buttons));done=NULL;ghost=NULL;page=0;editing=false;
        apply_background();create_home();
    }
}
static void start_ui(void)
{
    lv_obj_clean(lv_screen_active());home=NULL;home_wallpaper=NULL;apps_view=NULL;done=NULL;ghost=NULL;editing=false;dragging=false;selected=-1;progress=0;
    lv_obj_set_style_bg_color(lv_screen_active(),lv_color_black(),0);lv_obj_set_style_bg_opa(lv_screen_active(),255,0);
    lv_obj_set_style_text_color(lv_screen_active(),lv_color_hex(0xeeeaf6),0);
    lv_obj_set_style_text_font(lv_screen_active(),&lv_font_montserrat_14,0);
    lv_obj_t *prism=lv_image_create(lv_screen_active());lv_image_set_src(prism,&agentos_prism);lv_obj_set_pos(prism,95,112);
    lv_obj_t *brand=label(lv_screen_active(),"INJ Pass",0,253,320,&lv_font_montserrat_28);lv_obj_set_style_text_align(brand,LV_TEXT_ALIGN_CENTER,0);
    lv_obj_t *starting=label(lv_screen_active(),"AgentOS is starting...",0,354,320,&lv_font_montserrat_12);lv_obj_set_style_text_align(starting,LV_TEXT_ALIGN_CENTER,0);
    lv_obj_t *powered=label(lv_screen_active(),"Powered by",55,310,76,&lv_font_montserrat_12);
    lv_obj_set_style_text_color(powered,lv_color_hex(0xb8bbc3),0);
    lv_obj_t *injective=lv_image_create(lv_screen_active());lv_image_set_src(injective,&agentos_injective_brand);lv_obj_set_pos(injective,133,304);
    boot_label=label(lv_screen_active(),"Initializing system",28,396,240,&lv_font_montserrat_12);
    boot_percent=label(lv_screen_active(),"0%",264,396,45,&lv_font_montserrat_12);
    boot_bar=lv_bar_create(lv_screen_active());lv_obj_set_pos(boot_bar,28,421);lv_obj_set_size(boot_bar,264,4);
    lv_obj_set_style_bg_color(boot_bar,lv_color_hex(0x25252a),0);
    lv_obj_set_style_bg_color(boot_bar,lv_color_hex(0xdedee6),LV_PART_INDICATOR);
    lv_obj_set_style_bg_grad_color(boot_bar,lv_color_hex(0x91919c),LV_PART_INDICATOR);
    lv_obj_set_style_bg_grad_dir(boot_bar,LV_GRAD_DIR_VER,LV_PART_INDICATOR);
    label(lv_screen_active(),"Offline UI prototype / local assets",28,439,270,&lv_font_montserrat_12);
    lv_timer_create(boot_tick,70,NULL);
}
static void restart_async(void *unused) { (void)unused;start_ui(); }
static void restart_event(lv_event_t *e) { (void)e;lv_async_call(restart_async,NULL); }
static void user_main(void)
{
    tal_log_init(TAL_LOG_LEVEL_NOTICE,4096,(TAL_LOG_OUTPUT_CB)tkl_log_output);
    PR_NOTICE("AgentOS %s / T5AI V102 / 35565LCD / offline UI",PROJECT_VERSION);
    restore_preferences();
    if(board_register_hardware()!=OPRT_OK) {PR_ERR("Hardware registration failed");return;}
    lv_vendor_init(DISPLAY_NAME);
    start_ui();
    lv_vendor_start(5,1024*12);
}
static void thread_main(void *arg)
{
    (void)arg;user_main();tal_thread_delete(app_thread);app_thread=NULL;
}
void tuya_app_main(void)
{
    THREAD_CFG_T cfg;memset(&cfg,0,sizeof(cfg));
    cfg.stackDepth=1024*8;cfg.priority=THREAD_PRIO_1;cfg.thrdname="agentos_main";
    tal_thread_create_and_start(&app_thread,NULL,NULL,thread_main,NULL,&cfg);
}
