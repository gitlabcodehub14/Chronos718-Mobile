cmake_minimum_required(VERSION 3.22.1)

project("chronos718_native")

# Adds the native rendering and decompression bridge
add_library(
    chronos718_native
    SHARED
    native-lib.cpp
)

# Search for system libraries
find_library(log-lib log)
find_library(android-lib android)
find_library(gles2-lib GLESv2)
find_library(z-lib z)

target_link_libraries(
    chronos718_native
    ${log-lib}
    ${android-lib}
    ${gles2-lib}
    ${z-lib}
)
