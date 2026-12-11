#!/usr/bin/env python3
"""Build the trainer pages. index.html is the home page (choose a question type); the Explain trainer is explain.html.
Inlines src/data_*.js into src/template.html -> explain.html.
Edit the questions in src/data_<course>.js (higher, n5, ah), then run:  python3 build.py
A new course = a new src/data_<key>.js that sets COURSES.<key>={name,short,idp,topics,alt,raw}.
Course order on the page follows ORDER below."""
import os,re,sys
ORDER=['n5','higher','ah']
here=os.path.dirname(os.path.abspath(__file__))
t=open(os.path.join(here,'src','template.html'),encoding='utf-8').read()
parts=[]
for k in ORDER:
    p=os.path.join(here,'src','data_%s.js'%k)
    if os.path.exists(p): parts.append(open(p,encoding='utf-8').read())
pio=open(os.path.join(here,'src','progress_io.js'),encoding='utf-8').read()
mx=open(os.path.join(here,'src','mark_explain.js'),encoding='utf-8').read()
mo=open(os.path.join(here,'src','mark_open.js'),encoding='utf-8').read()
t=t.replace('/*__PROGIO__*/',pio).replace('/*__DATA__*/','\n'.join(parts)).replace('/*__MARKX__*/',mx)
data='\n'.join(parts)
open(os.path.join(here,'explain.html'),'w',encoding='utf-8').write(t)
print('built explain.html (%d KB) from %d course file(s)'%(len(t)//1024,len(parts)))
# flashcards page: same data and the same stylesheet
style=re.search(r'<style>(.*?)</style>',t,re.S).group(1)
f=open(os.path.join(here,'src','flash_template.html'),encoding='utf-8').read()
f=f.replace('/*__PROGIO__*/',pio).replace('/*__STYLE__*/',style).replace('/*__DATA__*/',data)
open(os.path.join(here,'flashcards.html'),'w',encoding='utf-8').write(f)
print('built flashcards.html (%d KB)'%(len(f)//1024))
# open-ended trainer page
ex=open(os.path.join(here,'src','open_extra.js'),encoding='utf-8').read()
o=open(os.path.join(here,'src','open_template.html'),encoding='utf-8').read()
o=o.replace('/*__PROGIO__*/',pio).replace('/*__STYLE__*/',style).replace('/*__DATA__*/',data).replace('/*__EXTRA__*/',ex).replace('/*__MARKO__*/',mo)
open(os.path.join(here,'openended.html'),'w',encoding='utf-8').write(o)
print('built openended.html (%d KB)'%(len(o)//1024))
# home page (index.html): picks the question type; course list comes from the data files
import json
courses={}
for k in ORDER:
    m=re.search(r"COURSES\.%s=\{name:'([^']*)',short:'([^']*)'"%k,'\n'.join(parts))
    if m: courses[k]={'name':m.group(1),'short':m.group(2)}
h=open(os.path.join(here,'src','home_template.html'),encoding='utf-8').read()
h=h.replace('/*__STYLE__*/',style).replace('/*__COURSES__*/',json.dumps(courses,ensure_ascii=False))
open(os.path.join(here,'index.html'),'w',encoding='utf-8').write(h)
print('built index.html home page (%d KB), courses: %s'%(len(h)//1024,', '.join(courses)))
# Mark the answer is now a tab inside the Explain and Open-ended trainers; markit.html just forwards old links there
open(os.path.join(here,'markit.html'),'w',encoding='utf-8').write("""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Mark the Answer</title>
<meta name="viewport" content="width=device-width, initial-scale=1"></head><body><p>Mark the answer is now a tab in the trainers. <a href="explain.html?tab=mark">Open it</a>.</p>
<script>var p=new URLSearchParams(location.search);var c=p.get('course');location.replace('explain.html?tab=mark'+(c?'&course='+encodeURIComponent(c):''))</script></body></html>""")
print('wrote markit.html (redirect to explain.html?tab=mark)')
