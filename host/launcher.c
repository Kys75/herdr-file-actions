// Separate the enhanced desktop's settings and IPC socket from stock Herdr.
// An explicit app home or Core session is retained for validation and testing.
#include <mach-o/dyld.h>
#include <libgen.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int main(int argc, char **argv) {
    (void)argc;
    char path[PATH_MAX], executable[PATH_MAX], app_home[PATH_MAX];
    uint32_t length = sizeof path;
    const char *home = getenv("HOME");
    if (!home || _NSGetExecutablePath(path, &length) ||
        snprintf(executable, sizeof executable, "%s/herdr-app", dirname(path)) >= (int)sizeof executable ||
        snprintf(app_home, sizeof app_home, "%s/.config/herdr-file-actions", home) >= (int)sizeof app_home)
        return 1;
    if (setenv("HERDR_APP_HOME", app_home, 0) || setenv("HERDR_APP_NO_UPDATE", "1", 1)) return 1;
    const char *inherited = getenv("PATH");
    char *search;
    if (asprintf(&search, "%s/.local/bin:/opt/homebrew/bin:%s", home, inherited ? inherited : "/usr/bin:/bin") < 0)
        return 1;
    if (setenv("PATH", search, 1)) return 1;
    argv[0] = executable;
    execv(executable, argv);
    perror("Cannot launch Herdr File Actions");
    return 1;
}
