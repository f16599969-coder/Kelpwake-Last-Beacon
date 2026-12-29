"""Turn Graph DSL source into standard, editable Blueprints using Epic's local editor tools.
Uses only the built-in toolset. No agents, cloud services or external models are called.
"""
import unreal as u, pathlib, re,json,sys
root=pathlib.Path(__file__).resolve().parents[1]
author=root/'Author'
source=author/'Graphs'
result=root/'Saved'/'Assembly'
result.mkdir(parents=True,exist_ok=True)
T=u.BlueprintToolset
D=u.get_default_object(u.BlueprintDslToolset)
E=u.EditorAssetLibrary
def get(name,parent):
    path='/Game/Shallows/'+name
    loaded=E.load_asset(path) if E.does_asset_exist(path) else T.create('/Game/Shallows',name,parent)
    if not loaded: raise RuntimeError('Asset unavailable '+name)
    return loaded
def compilegame():
    recipe=json.loads((author/'recipe.json').read_text(encoding='utf8'))
    hud=get('BP_Kelpwake',u.HUD)
    mode=get('BP_Watch',u.GameModeBase)
    used=set()
    for ty,names in recipe['members'].items():
        for name in names:
            if name in used: raise KeyError(name)
            used.add(name)
            T.add_variable(hud,name,ty)
    text='\n\n'.join((source/n).read_text(encoding='utf-8').strip() for n in recipe['sources'])+'\n'
    functions=re.findall(r'\(fn [`]([^\x60]+)[`]',text)
    assert len(set(functions))==len(functions)
    for name in functions:
        T.add_function_graph(hud,name,u.BlueprintFunctionFlags())
    r=D.call_method('Write',args=(hud.get_path_name(),text,''))
    (result/'Readback.bpd').write_text(r.dsl,encoding='utf-8')
    (result/'AuthorNotes.txt').write_text('\n'.join(str(s) for s in r.warnings),encoding='utf-8')
    warnings=list(T.compile_blueprint(hud))
    print("KELPWAKE HUD",len(used),"fields",len(functions),"functions",len(r.dsl),"canonical chars",flush=True)
    if not E.save_loaded_asset(hud,False):raise RuntimeError('Could not save BP_Kelpwake')
    warnings.extend(T.compile_blueprint(mode))
    cdo=u.get_default_object(mode.generated_class())
    cdo.set_editor_property('hud_class',hud.generated_class())
    cdo.set_editor_property('default_pawn_class',None)
    if not E.save_loaded_asset(mode,False):raise RuntimeError('Could not save BP_Watch')
    info=dict(engine=u.SystemLibrary.get_engine_version(),functions=functions,variables=len(used),warnings=warnings)
    (result/'Compiled.json').write_text(json.dumps(info,indent=2),encoding='utf-8')
    if warnings: print('KELPWAKE WARNINGS',warnings[:4])
    print('KW_DONE |',info["engine"],len(functions),"game graphs,",len(warnings),"compiler warnings")
compilegame()
