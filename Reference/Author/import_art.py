"""Offline import in UE 5.9. SourceArt and the Content directory share a project root."""
import unreal as u
from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parents[1]
src=root/'SourceArt'
# Store relative art links only. Interchange can record the workstation's absolute folder.
world=u.get_editor_subsystem(u.UnrealEditorSubsystem).get_editor_world()
for cvar in ('Interchange.FeatureFlags.Import.PNG','Interchange.FeatureFlags.Import.Audio.WAV'):
    u.SystemLibrary.execute_console_command(world,cvar+' 0')
    assert not u.SystemLibrary.get_console_variable_bool_value(cvar), cvar
stamp=root/'Saved'/'art-hashes.json'
old=json.loads(stamp.read_text()) if stamp.exists() else {}
new={}
jobs=[]
lib=u.EditorAssetLibrary
for f in sorted(src.glob('T_*.png')):
    md=hashlib.sha256(f.read_bytes()).hexdigest()
    new[f.stem]=md
    if old.get(f.stem)==md and lib.does_asset_exist('/Game/Tide/'+f.stem): continue
    task=u.AssetImportTask()
    for key,value in dict(filename=f.as_posix(),destination_path='/Game/Tide',destination_name=f.stem,automated=True,save=False,replace_existing=True,replace_existing_settings=True).items():
        task.set_editor_property(key,value)
    task.set_editor_property('factory',u.TextureFactory())
    jobs.append(task)
if jobs:
    u.AssetToolsHelpers.get_asset_tools().import_asset_tasks(jobs)
for task in jobs:
    assets=task.get_objects()
    assert len(assets)==1,task.get_editor_property('filename')
    tex=assets[0]
    tex.set_editor_property('compression_settings',u.TextureCompressionSettings.TC_EDITOR_ICON)
    tex.set_editor_property('lod_group',u.TextureGroup.TEXTUREGROUP_UI)
    tex.set_editor_property('mip_gen_settings',u.TextureMipGenSettings.TMGS_NO_MIPMAPS)
    tex.set_editor_property('never_stream',True)
    tex.set_editor_property('srgb',True)
    tex.set_editor_property('filter',u.TextureFilter.TF_BILINEAR)
    assert lib.save_loaded_asset(tex,False),tex.get_name()
assert new and all(lib.does_asset_exist('/Game/Tide/'+n) for n in new)
stamp.write_text(json.dumps(new,indent=2))
print('KW_DONE | textures',len(new),'imported',len(jobs))
# SoundWave import stays inside the same project and uses Unreal's built-in WAV importer.
audio=[]
for f in sorted((root/'SourceFX').glob('S_*.wav')):
    t=u.AssetImportTask()
    for k,v in dict(filename=f.as_posix(),destination_path='/Game/Chimes',destination_name=f.stem,automated=True,save=True,replace_existing=True).items():
        t.set_editor_property(k,v)
    t.set_editor_property('factory',u.SoundFactory())
    audio.append(t)
if audio:
    u.AssetToolsHelpers.get_asset_tools().import_asset_tasks(audio)
    for task in audio:
        assets=task.get_objects()
        assert len(assets)==1 and isinstance(assets[0],u.SoundWave),task.get_editor_property('filename')
        assert lib.save_loaded_asset(assets[0],False)
    print('KW_DONE | SoundWaves',len(audio))
