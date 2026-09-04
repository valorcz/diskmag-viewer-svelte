---
id: "08"
title: "ANATOMY OF AN ELF: DEEP BINARY DISSECTION"
authors:
  - name: "Vašek Lorenc"
    handle: "valorcz"
created: "2026-03-07"
category: "Systems & Binary Forensics"
labels:
  - "elf"
  - "binary-analysis"
  - "reverse-engineering"
  - "linux"
  - "kernel"
music: "04"
summary: "Dissecting the Executable and Linkable Format from System V ABI origins to headers, program segments, and modern exploit mitigations."
---

# ANATOMY OF AN ELF: DEEP BINARY DISSECTION

Every time you execute `./binary` inside a Linux terminal, the kernel's `execve` syscall triggers a sophisticated orchestration of parsing, memory mapping, and dynamic resolution. At the heart of this subsystem lies the **Executable and Linkable Format (ELF)**.

First standardized in the System V Application Binary Interface (SVR4) by AT&T Bell Labs, ELF replaced legacy formats like `a.out` and `COFF`. Decades later, ELF remains the dominant binary specification across Linux distributions, Android (Bionic), FreeBSD, Solaris, and gaming consoles like the PlayStation 4 and PlayStation 5.

Understanding ELF structures is an essential prerequisite for reverse engineering, rootkit detection, vulnerability exploitation, and low-level systems programming.

```
+-------------------------------------------------------------+
|                      ELF FILE LAYOUT                        |
+-------------------------------------------------------------+
|  ELF Header (Elf64_Ehdr)                                    |
|  - Magic: 7f 45 4c 46                                       |
|  - Architecture, Endianness, Entry Point Address            |
+-------------------------------------------------------------+
|  Program Header Table (Elf64_Phdr) [Execution View]         |
|  - PT_LOAD     (Text / Code Segment: R-X)                   |
|  - PT_LOAD     (Data / Heap Segment: RW-)                   |
|  - PT_DYNAMIC  (Dynamic Linking Metadata)                   |
|  - PT_INTERP   (Path to dynamic linker: /lib64/ld-linux...) |
|  - PT_GNU_RELRO (Read-Only After Relocation)                |
+-------------------------------------------------------------+
|  Sections (.text, .rodata, .data, .bss, .got, .plt)         |
|  Actual compiled machine instructions and initialized data  |
+-------------------------------------------------------------+
|  Section Header Table (Elf64_Shdr) [Linking View]           |
|  - Section names, offsets, sizes, flags                     |
|  - Symbol Tables (.symtab, .dynsym) & Strings (.strtab)     |
+-------------------------------------------------------------+
```

---

## From a.out and COFF to System V ABI

Before ELF became the standard, early Unix environments relied on simpler binary formats that struggled as systems evolved:

1. **`a.out` (Assembler Output)**: A bare-bones format consisting of a 32-byte header followed by code, initialized data, and symbol tables. It lacked native support for shared dynamic libraries, cross-compilation target architectures, and granular memory protection flags.
2. **COFF (Common Object File Format)**: Introduced in AT&T UNIX System V, COFF added section support and debug symbols, but it imposed rigid limits on the number of sections and had poor support for dynamic linking.

The System V Application Binary Interface (SVR4) introduced ELF with two complementary architectural viewpoints:
- **The Linking View**: Analyzed by the compiler and static linker (`ld`) via the **Section Header Table**.
- **The Execution View**: Analyzed by the kernel and dynamic loader (`ld.so`) via the **Program Header Table**.

---

## The ELF Header: Magic Signatures & Architecture

Every ELF binary begins with the ELF Header (`Elf64_Ehdr` on 64-bit platforms, defined in `<elf.h>`). It occupies the first 64 bytes of the file:

```c
typedef struct {
    unsigned char e_ident[16];   /* Magic number and file identification */
    uint16_t      e_type;        /* Object file type (EXEC, DYN, REL) */
    uint16_t      e_machine;     /* Architecture (x86_64, ARM, MIPS) */
    uint32_t      e_version;     /* Object file version (EV_CURRENT = 1) */
    uint64_t      e_entry;       /* Virtual address of entry point */
    uint64_t      e_phoff;       /* Program header table file offset */
    uint64_t      e_shoff;       /* Section header table file offset */
    uint32_t      e_flags;       /* Processor-specific flags */
    uint16_t      e_ehsize;      /* ELF header size in bytes */
    uint16_t      e_phentsize;   /* Size of program header entry */
    uint16_t      e_phnum;       /* Number of program header entries */
    uint16_t      e_shentsize;   /* Size of section header entry */
    uint16_t      e_shnum;       /* Number of section header entries */
    uint16_t      e_shstrndx;    /* Section index containing string table */
} Elf64_Ehdr;
```

### Dissecting `e_ident` Magic Bytes

Inspecting the first 16 bytes using `hexdump -C`:

```text
00000000  7f 45 4c 46 02 01 01 00  00 00 00 00 00 00 00 00  |.ELF............|
```

- `0x00 - 0x03`: `0x7F 'E' 'L' 'F'` — Magic signature verifying this is an ELF file.
- `0x04`: `0x02` — Class (`1` = 32-bit `ELFCLASS32`, `2` = 64-bit `ELFCLASS64`).
- `0x05`: `0x01` — Endianness (`1` = Little Endian `ELFDATA2LSB`, `2` = Big Endian `ELFDATA2MSB`).
- `0x06`: `0x01` — Original ELF version (`EV_CURRENT`).
- `0x07`: `0x00` — Target Operating System / ABI (`0` = System V, `3` = Linux, `9` = FreeBSD).
- `0x08 - 0x0F`: Padding zero bytes reserved for future extension.

---

## Program Headers: The Execution and Loader View

While compilers inspect sections, the Linux kernel and the dynamic linker care almost exclusively about **segments** described in the Program Header Table (`Elf64_Phdr`):

```c
typedef struct {
    uint32_t   p_type;      /* Segment type (LOAD, DYNAMIC, INTERP, NOTE) */
    uint32_t   p_flags;     /* Segment flags (PF_X, PF_W, PF_R) */
    uint64_t   p_offset;    /* Segment file offset */
    uint64_t   p_vaddr;     /* Virtual memory address */
    uint64_t   p_paddr;     /* Physical address (unused on Linux) */
    uint64_t   p_filesz;    /* Segment size in file */
    uint64_t   p_memsz;     /* Segment size in memory (includes BSS) */
    uint64_t   p_align;     /* Alignment granularity (typically 4096 / 2MB) */
} Elf64_Phdr;
```

### Critical Segment Types

1. **`PT_LOAD`**: Maps a contiguous byte range from the file directly into virtual memory pages with specific permissions:
   - **Text Segment** (`PF_R | PF_X`): Read + Execute. Contains compiled binary instructions.
   - **Data Segment** (`PF_R | PF_W`): Read + Write. Contains global/static variables and heap initialization.
2. **`PT_INTERP`**: An ASCII path pointing to the dynamic runtime linker (e.g. `/lib64/ld-linux-x86-64.so.2`). When mapped, the kernel jumps execution to this interpreter instead of `e_entry`.
3. **`PT_DYNAMIC`**: Contains an array of tags (`Elf64_Dyn`) specifying dependencies (`DT_NEEDED`), relocations (`DT_RELA`), and symbol lookup tables.
4. **`PT_GNU_STACK`**: Security flag instructing the kernel whether the execution stack should have execution rights (`PF_X`). If missing `PF_X`, stack buffer overflow code execution is blocked.

---

## Section Headers: Compiler & Linker View

Located at file offset `e_shoff`, the Section Header Table divides the binary into logical containers used during static compilation and debug analysis:

| Section | Role | Permissions |
| :--- | :--- | :--- |
| **`.text`** | Executable CPU machine instructions. | `AX` (Alloc + Exec) |
| **`.rodata`**| Read-only constants, formatted strings (`printf`), lookup tables. | `A` (Alloc) |
| **`.data`** | Initialized global and static variables. | `WA` (Write + Alloc) |
| **`.bss`**  | Zero-initialized data. Occupies 0 bytes on disk, but allocated in RAM. | `WA` (Write + Alloc) |
| **`.plt`**  | Procedure Linkage Table (trampolines for dynamic function calls). | `AX` (Alloc + Exec) |
| **`.got`**  | Global Offset Table (pointers resolved by runtime dynamic linker). | `WA` (Write + Alloc) |
| **`.symtab`**| Complete static symbol table (function names, variables, offsets). | None (Stripped) |
| **`.dynsym`**| Minimal dynamic symbols required at runtime for shared libraries. | `A` (Alloc) |

---

## Reverse Engineering & Dissection Tooling

Forensic analysts and vulnerability researchers rely on standard Linux CLI utilities to dissect ELF binaries without executing them.

### 1. `readelf` — Complete ELF Metadata Parser

To view the ELF header and segment table:

```bash
# Read main header
readelf -h /usr/bin/id

# Read all program headers (segments)
readelf -l /usr/bin/id

# Inspect section headers
readelf -S /usr/bin/id
```

### 2. `objdump` — Disassembly and Symbol Tables

To inspect the disassembly of the `.text` segment:

```bash
objdump -d -M intel /usr/bin/id | head -n 40
```

### 3. Programmatic Inspection with Python and `pwntools`

When automating binary audits, Python libraries like `pwntools` or `lief` provide programmatic access:

```python
from pwn import ELF

binary = ELF('/usr/bin/id')

print(f"Entry Point: {hex(binary.entry)}")
print(f"Arch:        {binary.arch} ({binary.bits} bits)")
print(f"PIE:         {binary.pie}")
print(f"RELRO:       {binary.relro}")
print(f"Canary:      {binary.canary}")
print(f"NX:          {binary.nx}")
```

---

## Modern Exploit Mitigations Embedded in ELF

Modern Linux toolchains (`gcc`, `clang`, and `glibc`) embed defense-in-depth mitigations directly within ELF flags:

1. **Position Independent Executable (PIE)**: Compiled with `e_type = ET_DYN` rather than `ET_EXEC`. When combined with Address Space Layout Randomization (ASLR), the kernel randomizes the base virtual address on each execution.
2. **No-Execute (NX / DEP)**: Indicated by `PT_GNU_STACK` having flags `PF_R | PF_W` (without `PF_X`). Prevents shellcode execution on the stack or heap.
3. **Stack Canaries (`__stack_chk_fail`)**: Compiler-injected entropy guard values placed between local variables and the saved frame pointer/return address.
4. **Relocation Read-Only (Full RELRO)**:
   - When compiled with `-Wl,-z,relro,-z,now`, the linker marks the Global Offset Table (`.got`) as read-only (`PT_GNU_RELRO`) immediately after the dynamic linker resolves all symbols at startup.
   - This completely neutralizes GOT-overwrite exploitation techniques.

Understanding the internal anatomy of ELF binaries turns compiled black-box executables into transparent, inspectable architectures.
