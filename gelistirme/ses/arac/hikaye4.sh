#!/bin/bash
# Söz kaydını kaldığı yerden sürdürür.
cd "$(dirname "$0")"/ses
export GLIBC_TUNABLES=glibc.malloc.hugetlb=1:glibc.malloc.arena_max=2:glibc.malloc.trim_threshold=2147483648:glibc.malloc.mmap_threshold=33554432
exec nohup vox/bin/python -W ignore arac/hikaye4.py soz "$@" > hikaye4.log 2>&1
