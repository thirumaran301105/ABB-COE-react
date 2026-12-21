"""Minimal RAPID inspector: lists modules, procedures, robtargets, jointtargets, tooldata, wobjdata and move instructions.
Read-only analysis. It never executes anything."""
import re

def parse_module(text: str) -> dict:
    name = (re.search(r'^\s*MODULE\s+(\w+)', text, re.M | re.I) or [None, None])[1]
    return {
        "module": name,
        "procs": re.findall(r'^\s*PROC\s+(\w+)\s*\(', text, re.M | re.I),
        "main_present": bool(re.search(r'^\s*PROC\s+main\s*\(', text, re.M | re.I)),
        "robtargets": re.findall(r'(?:CONST|PERS|VAR)\s+robtarget\s+(\w+)', text, re.I),
        "jointtargets": re.findall(r'(?:CONST|PERS|VAR)\s+jointtarget\s+(\w+)', text, re.I),
        "tooldata": re.findall(r'(?:PERS|CONST|VAR)\s+tooldata\s+(\w+)', text, re.I),
        "wobjdata": re.findall(r'(?:PERS|CONST|VAR)\s+wobjdata\s+(\w+)', text, re.I),
        "moves": [m.strip() for m in re.findall(r'^\s*(Move(?:J|L|C|AbsJ)\s+[^;]+);', text, re.M | re.I)],
        "signals": re.findall(r'\b(?:SetDO|Set|Reset|WaitDI|WaitDO)\s+(\w+)', text, re.I),
    }
