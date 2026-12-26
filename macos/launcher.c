// Finder should be able to start another window while a previous service is
// finishing its last backup. Keep the launcher separate from the local engine.
#include <mach-o/dyld.h>
#include <limits.h>
#include <libgen.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <spawn.h>
#include <string.h>
extern char **environ;

int main(int argc, char **argv) {
    char binary[PATH_MAX], resolved[PATH_MAX], engine[PATH_MAX];
    uint32_t size = sizeof(binary);
    if (_NSGetExecutablePath(binary, &size) || !realpath(binary, resolved)) return 1;
#ifdef __arm64__
    const char *cpu = "arm64";
#else
    const char *cpu = "x64";
#endif
    int n = snprintf(engine, sizeof(engine), "%s/Creator-%s", dirname(resolved), cpu);
    if (n < 0 || n >= (int)sizeof(engine)) return 1;
    if (argc > 1 && !strcmp(argv[1], "--test-library")) {
        if (argc != 3) return 2;
        argv[0] = engine;
        execv(engine, argv);
        return 1;
    }
    if (argc > 1 && !strncmp(argv[1], "--test-", 7)) return 2;
    char *const args[] = {engine, NULL};
    pid_t pid;
    posix_spawnattr_t attributes;
    if (posix_spawnattr_init(&attributes) != 0) return 1;
    int failed = posix_spawnattr_setflags(&attributes, POSIX_SPAWN_SETPGROUP) ||
                 posix_spawnattr_setpgroup(&attributes, 0) ||
                 posix_spawn(&pid, engine, NULL, &attributes, args, environ);
    posix_spawnattr_destroy(&attributes);
    return failed;
}
