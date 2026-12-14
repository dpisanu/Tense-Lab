#!/usr/bin/env python3
"""Validates the editable content before GitHub Pages deploys."""
import json
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parent.parent
LEVELS = {'easy', 'medium', 'hard', 'difficult'}
TRACKS = {'simple','continuous','perfect','perfect-continuous'}
ERAS = {'present','past','future'}

def load(name):
    try:
        return json.loads((ROOT/'data'/name).read_text(encoding='utf8'))
    except (ValueError, FileNotFoundError) as e:
        raise SystemExit(f'ERROR: data/{name} kann nicht geladen werden: {e}')


def validate():
    tenses=load('tenses.json'); cards=load('cards.json'); cases=load('sentence-lab.json')
    errors=[]
    if not isinstance(tenses,list) or not isinstance(cards,list) or not isinstance(cases,list):
        raise SystemExit('ERROR: Alle JSON-Dateien müssen Arrays sein.')
    ids={}
    for i,t in enumerate(tenses,1):
        if not isinstance(t,dict):errors.append(f'Tense #{i}: Objekt erwartet');continue
        for key in ('id','name','de','era','track','formula','when','short','signal','parts','examples','conjugation','tip','recognition'):
            if key not in t:errors.append(f'Tense #{i}: Feld {key!r} fehlt')
        if not all(k in t for k in ('id','era','track')):continue
        if t['id'] in ids:errors.append(f'Doppelte Tense-ID: {t["id"]}')
        ids[t['id']]=t
        if t['era'] not in ERAS or t['track'] not in TRACKS:errors.append(f'Ungültige Matrix-Position für {t["id"]}')
        if not isinstance(t.get('school'),bool):errors.append(f'{t["id"]}: school muss true oder false sein')
        if not all(k in t.get('examples',{}) for k in ('positive','negative','question')):errors.append(f'{t["id"]}: positive/negative/question fehlt')
        checkin=t.get('checkin')
        if not isinstance(checkin,dict):
            errors.append(f'{t["id"]}: checkin-Objekt fehlt')
        else:
            for field in ('negativeFormula','questionFormula'):
                if not isinstance(checkin.get(field),str) or not checkin[field].strip():
                    errors.append(f'{t["id"]}: checkin.{field} muss Text enthalten')
            answers=checkin.get('shortAnswers')
            if not isinstance(answers,dict) or any(not isinstance(answers.get(q),str) or not answers[q].strip() for q in ('yes','no')):
                errors.append(f'{t["id"]}: checkin.shortAnswers.yes/no müssen Text enthalten')
    seen=set();count=Counter()
    for i,c in enumerate(cards,1):
        if not isinstance(c,dict):errors.append(f'Karte #{i}: Objekt erwartet');continue
        if not all(k in c for k in ('sentence','tense','difficulty')):
            errors.append(f'Karte #{i}: Pflichtfelder sentence/tense/difficulty fehlen');continue
        if not isinstance(c['sentence'],str) or not c['sentence'].strip():errors.append(f'Karte #{i}: Leerer Satz')
        if c['tense'] not in ids:errors.append(f'Karte #{i}: Unbekannte tense-ID {c["tense"]!r}')
        if c['difficulty'] not in LEVELS:errors.append(f'Karte #{i}: Unbekannte Schwierigkeit {c["difficulty"]!r}')
        if not isinstance(c.get('focus',''),str) or c.get('focus','') not in c['sentence']:
            errors.append(f'Karte #{i}: focus muss wörtlich im Satz vorkommen')
        key=(c['sentence'].lower(),c['tense'],c['difficulty'])
        if key in seen:errors.append(f'Karte #{i}: Doppelter Satz in derselben Kategorie')
        seen.add(key)
        count[(c['tense'],c['difficulty'])]+=1
    for id in ids:
        for level in LEVELS:
            if count[(id,level)]==0:errors.append(f'{id}: Keine Sätze für {level}')
    # Sentence Lab: check that GitHub contributions don't create impossible or unscorable cases.
    case_ids=set(); case_count=Counter()
    valid_clues={'time','context','form'}
    for i,case in enumerate(cases,1):
        tag=f'Satzlabor-Fall #{i}'
        if not isinstance(case,dict):errors.append(f'{tag}: Objekt erwartet');continue
        case_id=case.get('id');tense=case.get('tense');level=case.get('difficulty')
        if not isinstance(case_id,str) or not case_id.strip():errors.append(f'{tag}: gültige ID fehlt')
        elif case_id in case_ids:errors.append(f'{tag}: doppelte ID {case_id!r}')
        case_ids.add(case_id)
        if tense not in ids:errors.append(f'{tag}: Unbekannte tense-ID {tense!r}')
        if level not in LEVELS:errors.append(f'{tag}: Schwierigkeit {level!r} ist ungültig')
        if tense in ids and level in LEVELS:case_count[(tense,level)]+=1
        if case.get('mode') not in ('sentence','story'):errors.append(f'{tag}: mode muss sentence oder story sein')
        segments=case.get('segments')
        if not isinstance(segments,list) or not segments:errors.append(f'{tag}: segments muss eine nicht-leere Liste sein');continue
        blanks=0;decisive=0;clue_count=0
        for j,seg in enumerate(segments,1):
            if not isinstance(seg,dict):errors.append(f'{tag}, Teil {j}: Objekt erwartet');continue
            if 'blank' in seg:
                blanks+=1
                if not isinstance(seg['blank'],str) or not seg['blank'].strip():errors.append(f'{tag}, Teil {j}: Leere Grundform')
                if 'text' in seg or 'clue' in seg:errors.append(f'{tag}, Teil {j}: Lücke darf nicht gleichzeitig Text sein')
            elif 'text' in seg and isinstance(seg['text'],str) and seg['text']:
                if 'clue' in seg:
                    clue_count+=1
                    if seg.get('clue') not in valid_clues or seg.get('role') not in ('decisive','supporting'):
                        errors.append(f'{tag}, Teil {j}: clue oder role ist ungültig')
                    if seg.get('role')=='decisive':decisive+=1
                elif 'role' in seg:errors.append(f'{tag}, Teil {j}: role ohne clue')
            else:errors.append(f'{tag}, Teil {j}: text oder blank fehlt')
        if blanks!=1:errors.append(f'{tag}: genau eine Lücke benötigt, gefunden {blanks}')
        if not decisive and not (isinstance(case.get('context_de'),str) and case['context_de'].strip()):
            errors.append(f'{tag}: ohne eindeutigen Hinweis muss context_de helfen')
        answer=case.get('correctForm')
        opts=case.get('choices')
        if not isinstance(answer,str) or not answer.strip():errors.append(f'{tag}: correctForm fehlt')
        if not isinstance(opts,list) or len(opts)!=4 or not all(isinstance(x,str) and x.strip() for x in opts):
            errors.append(f'{tag}: choices muss genau vier Textoptionen enthalten')
        elif answer not in opts or len(set(opts))!=len(opts):
            errors.append(f'{tag}: richtige Lösung fehlt oder choices enthalten Duplikate')
        reason=case.get('reason'); reasons=case.get('reasons')
        if not isinstance(reasons,list) or len(reasons)!=3 or not all(isinstance(r,dict) and isinstance(r.get('id'),str) and isinstance(r.get('text_de'),str) and r['text_de'].strip() for r in reasons):
            errors.append(f'{tag}: reasons muss genau drei Begründungen enthalten')
        elif reason not in {r['id'] for r in reasons} or len({r['id'] for r in reasons})!=3:
            errors.append(f'{tag}: reason fehlt oder reasons sind doppelt')
        for field in ('explanation_de','hint_de'):
            if not isinstance(case.get(field),str) or not case[field].strip():errors.append(f'{tag}: {field} fehlt')
    for id in ids:
        for level in LEVELS:
            if not case_count[(id,level)]:errors.append(f'{id}: Kein Satzlabor-Fall für {level}')
    if errors:
        print('Datenprüfung fehlgeschlagen:')
        for msg in errors:print('  -',msg)
        raise SystemExit(1)
    print(f'OK: {len(tenses)} Zeitformen, {len(cards)} Karten und {len(cases)} Satzlabor-Fälle geprüft.')
    print(f'Jede Zeitform besitzt Sätze in allen vier Schwierigkeiten. ✓')

if __name__=='__main__':validate()
