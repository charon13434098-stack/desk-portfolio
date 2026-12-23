weld=person.modifiers.new('Close UV seams','WELD');weld.merge_threshold=.00007
deci=person.modifiers.new('Browser LOD','DECIMATE');deci.ratio=.22
C.view_layer.update()
run('desk-portfolio/source/repair')
weld=miso.modifiers.new('Join coincident GLB seam vertices','WELD')
weld.merge_threshold=.000012
reduction=miso.modifiers.new('Loaf cat LOD','DECIMATE')
reduction.ratio=min(1,9050/len(miso.data.polygons))
C.view_layer.update()
