#!/bin/bash
cd "$(dirname "$0")"/ses
export GLIBC_TUNABLES=glibc.malloc.hugetlb=1:glibc.malloc.arena_max=2:glibc.malloc.trim_threshold=2147483648:glibc.malloc.mmap_threshold=33554432
export CINS=1 ESIK=.2 DEN=9 SEC=kb_h3k_25,kb_h3k_33,kb_h3k_30,sr_h3s_7,nr_h3n_19,kb_h3k_21
exec nohup vox/bin/python -W ignore arac/hikaye3.py soz > hikaye3y.log 2>&1
