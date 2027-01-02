#!/bin/bash
# genc.sh <betik> <günlük> … : genç ses işlerini arka planda çalıştırır
cd "$(dirname "$0")"/ses; b=$1; g=$2; shift 2
export GLIBC_TUNABLES=glibc.malloc.hugetlb=1:glibc.malloc.arena_max=2:glibc.malloc.trim_threshold=2147483648:glibc.malloc.mmap_threshold=33554432
exec nohup vox/bin/python -W ignore arac/$b "$@" > genc/$g.log 2>&1
