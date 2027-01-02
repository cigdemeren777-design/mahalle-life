#!/bin/bash
cd "$(dirname "$0")"/ses
export GLIBC_TUNABLES=glibc.malloc.hugetlb=1:glibc.malloc.arena_max=2:glibc.malloc.trim_threshold=2147483648:glibc.malloc.mmap_threshold=33554432
export CINS=1 ESIK=.6 DEN=5
exec nohup vox/bin/python -W ignore arac/silah.py soz > silah.log 2>&1
