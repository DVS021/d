"""Check the published content against the original DOCX and PPTX, without Office dependencies."""
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET
import json
import re

root = Path(__file__).resolve().parent.parent
source = (root / 'assets/learning.js').read_text()
learning = json.loads(re.search(r'window.PORTAL_LEARNING = ([\s\S]*);\s*$', source)[1])
w = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(root / 'documents/glossary-v2.docx') as archive:
    document = ET.fromstring(archive.read('word/document.xml'))
paragraphs = [''.join(t.text or '' for t in p.findall('.//w:t', w)).strip()
              for p in document.findall('w:body/w:p', w)]
definitions = paragraphs[paragraphs.index('Термины и определения') + 1:]
definitions = [re.match(r'^(.+?)\s[-–—]\s?(.*)$', text, re.S) for text in definitions if text]
assert len(definitions) == len(learning['glossary']['terms']) == 87
for original, published in zip(definitions, learning['glossary']['terms']):
    assert original, 'Definition could not be parsed'
    current_terms = {
        'term-059': 'Проверка ведения Интереса',
        'term-060': 'Результат проверки ведения Интереса',
    }
    if published['id'] in current_terms:
        assert published['standard'] == 5 and published['term'] == current_terms[published['id']]
    else:
        assert (original[1], original[2]) == (published['term'], published['desc']), published['term']

a = {'a': 'http://schemas.openxmlformats.org/drawingml/2006/main'}
with ZipFile(root / 'documents/sales-memos-v2.pptx') as archive:
    slides = sorted([n for n in archive.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', n)],
                    key=lambda n: int(re.search(r'(\d+)\.xml', n)[1]))
    assert len(slides) == len(learning['memos']) == 9
    assert {memo['slide'] for memo in learning['memos']} == set(range(1, 10))
    assert len([m for m in learning['memos'] if m['standard'] == 5]) == 3
    presentation_ns = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main'}
    relation_ns = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    relationships = {rel.get('Id'): rel.get('Target') for rel in
                     ET.fromstring(archive.read('ppt/_rels/presentation.xml.rels'))}
    presentation = ET.fromstring(archive.read('ppt/presentation.xml'))
    slide_order = [relationships[slide.get('{' + relation_ns + '}id')] for slide in
                   presentation.findall('p:sldIdLst/p:sldId', presentation_ns)]
    assert slide_order == [f"slides/slide{memo['slide']}.xml" for memo in learning['memos']]
    for memo in learning['memos']:
        name = f"ppt/slides/slide{memo['slide']}.xml"
        xml = ET.fromstring(archive.read(name))
        original = [''.join(t.text or '' for t in p.findall('.//a:t', a)) for p in xml.findall('.//a:p', a)]
        original = [p for p in original if p.strip()]
        published = [str(memo['standard']), f"Стандарт №{memo['standard']}", memo['title'], memo['summary'], 'Памятка сотрудника ОП']
        published.extend(memo['flow'])
        for section in memo['sections']:
            published.extend([section['title'], *section['items']])
        published.extend(memo['notes'])
        published.append('Мини-проверка')
        for metric in memo['metrics']:
            published.extend([metric['value'], metric['label']])
        # The web versions of slides 6 and 7 supersede specific archived lines.
        revised_lines = {6: (17, 24, 29, 30), 7: (17, 27, 29, 30)}.get(memo['slide'], ())
        assert len(original) == len(published), memo['slide']
        assert all(old == new for i, (old, new) in enumerate(zip(original, published))
                   if i not in revised_lines), f"Slide {memo['slide']} differs from original"
interest_memos = [memo for memo in learning['memos'] if memo['standard'] == 5]
interest_memo_text = json.dumps(interest_memos, ensure_ascii=False).lower()
assert 'квалификаци' not in interest_memo_text and '2 раб. дня' not in interest_memo_text
assert 'проверяют при создании и в ходе работы' in interest_memo_text
assert 'не позднее следующего рабочего дня' in interest_memo_text
print('PASS: glossary and memos match the original files outside the Standard 5 web revisions')

# The working-question index and permanent case numbers follow the uploaded navigator.
portal_source = (root / 'assets/data.js').read_text()
questions = json.loads(re.search(r'const workQuestions = (\[[\s\S]*?\n\]);', portal_source)[1])
navigator_cases = json.loads(re.search(r'const navigatorCases = (\[[\s\S]*?\n\]);', portal_source)[1])
with ZipFile(root / 'documents/sales-navigator-2026-10-28.docx') as archive:
    navigator = ET.fromstring(archive.read('word/document.xml'))
    paragraphs = [''.join(t.text or '' for t in p.findall('.//w:t', w)).strip()
                  for p in navigator.findall('.//w:p', w)]
    normalized = {' '.join(p.split()) for p in paragraphs}
    assert len(questions) == 24
    for question in questions:
        assert ' '.join(question['title'].split()) in normalized, question['id']
    original_numbers = [match[1] for text in paragraphs
                        if (match := re.match(r'^КЕЙС\s+(\d{3})\s', text))]
    assert original_numbers == [case['number'] for case in navigator_cases]
    assert len(original_numbers) == 13
print('PASS: all 24 questions and 13 permanent case numbers match the uploaded navigator')

# Full standards use the final originals, including tables and appendices.
source = (root / 'assets/materials.js').read_text()
materials = json.loads(re.search(r'window.PORTAL_MATERIALS = ([\s\S]*);\s*$', source)[1])


def published_paragraphs(blocks):
    result = []
    for block in blocks:
        if 'text' in block:
            result.append(block['text'])
        if block['type'] == 'table':
            for row in block['rows']:
                for cell in row:
                    result.extend(published_paragraphs(cell['blocks']))
    return result


assert [doc['id'] for doc in materials['standards']] == [1, 2, 3, 4, 5, 6]
for doc in materials['standards']:
    with ZipFile(root / doc['source']) as archive:
        document = ET.fromstring(archive.read('word/document.xml'))
        styles = ET.fromstring(archive.read('word/styles.xml'))
        toc_styles = {s.get('{' + w['w'] + '}styleId') for s in styles
                      if s.find('w:name', w) is not None and
                      s.find('w:name', w).get('{' + w['w'] + '}val', '').lower().startswith('toc ')}
        original = []
        for paragraph in document.findall('w:body//w:p', w):
            style = paragraph.find('w:pPr/w:pStyle', w)
            if style is not None and style.get('{' + w['w'] + '}val') in toc_styles:
                continue  # Word page numbers are replaced by clickable web navigation.
            content = ''.join(t.text or '' for t in paragraph.findall('.//w:t', w)).strip()
            if content:
                original.append(content)
        assert original == published_paragraphs(doc['blocks']), f"Full standard {doc['id']} differs from original"
        images = [b for b in doc['blocks'] if b['type'] == 'image']
        media = [name for name in archive.namelist() if name.startswith('word/media/')]
        if doc['id'] == 6:
            # Word can keep unused image parts; only embedded drawings are published.
            rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(archive.read('word/_rels/document.xml.rels'))}
            embed = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed'
            media = ['word/' + rels[d.get(embed)] for d in document.findall('.//a:blip', a) if d.get(embed) in rels]
        assert len(images) == len(media)
        for image in images:
            name = Path(image['src']).name.split(f"standard-{doc['id']}-", 1)[1]
            assert (root / image['src']).read_bytes() == archive.read('word/media/' + name)
    print(f"PASS: full standard {doc['id']}, {len(original)} paragraphs including tables and appendices")

p = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
     'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', **a}
lessons = materials.get('lessons', [materials['lesson']])
assert [lesson['id'] for lesson in lessons] == ['1', '2', '3', '3-advanced', '4', '5', '6']
for lesson in lessons:
    with ZipFile(root / lesson['source']) as archive:
        rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(archive.read('ppt/_rels/presentation.xml.rels'))}
        order = ET.fromstring(archive.read('ppt/presentation.xml')).findall('p:sldIdLst/p:sldId', p)
        assert len(order) == len(lesson['slides']) == {'4':22,'5':18,'6':7}.get(lesson['id'],30)
        for item, slide in zip(order, lesson['slides']):
            name = 'ppt/' + rels[item.get('{' + p['r'] + '}id')]
            xml = ET.fromstring(archive.read(name))
            original = [''.join(t.text or '' for t in para.findall('.//a:t', a)) for para in xml.findall('.//a:p', a)]
            assert [t for t in original if t.strip()] == slide['paragraphs'], f"Lesson {lesson['id']} slide {slide['number']} differs"
    if 'cover' in lesson:
        assert (root / lesson['cover']).is_file()
    assert not lesson['pdf'] or (root / lesson['pdf']).is_file()
    print(f"PASS: Lesson {lesson['id']} presentation matches the source")
