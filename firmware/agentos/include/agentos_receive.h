#pragma once
#include <stdbool.h>
/* Public receiving data only; caller invokes on the LVGL/UI thread after wallet authorization.
 * A NULL address clears the account. No test account is ever selected by default. */
bool agentos_set_receive_address(const char *evm_address);
