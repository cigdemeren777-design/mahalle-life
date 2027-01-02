#!/bin/bash
cd "$(dirname "$0")"/ses
export GLIBC_TUNABLES=glibc.malloc.hugetlb=1:glibc.malloc.arena_max=2:glibc.malloc.trim_threshold=2147483648:glibc.malloc.mmap_threshold=33554432
export CINS=1 ESIK=.15 DEN=6
SEC=kb_h2k_50 vox/bin/python -W ignore arac/hikaye2.py soz kb > yeni2.log 2>&1
SEC=kb_h3k_47 vox/bin/python -W ignore arac/hikaye3.py soz kb > yeni3.log 2>&1
