# RATDA

RATDA (Recomposición a través de algoritmos) is an artwork that plays a continuous stream of music. The music is put together from looping stems, chosen by the live weather in Buenos Aires.

## Language

**Track**:
One of the four layers of the music: *melodía*, *contramelodía*, *sostén* and *bajo*. Each track follows exactly one weather parameter. Tracks loop independently of each other, with no shared tempo or alignment.
_Avoid_: Voice, channel, layer

**Stem**:
One looping audio sample that belongs to a track. A track has many stems, and only one of them sounds at a time.
_Avoid_: Sample, file, cell, sound cell

**Active stem**:
The stem in a track that the current weather reading selects.

**Weather parameter**:
One of the four measured quantities that drive the piece: pressure (*melodía*), wind speed (*contramelodía*), humidity (*sostén*) and temperature (*bajo*).

**Weather reading**:
One snapshot of all four weather parameters for Buenos Aires.
_Avoid_: Weather data, weather result

**Visual element**:
One drawn part of the scene that follows one weather parameter, such as the pressure background, the cracks, the humidity stain, the lightbulb, the tree or the little creature. It has several images, and the current weather reading selects which one shows.
_Avoid_: Animation, layer, sprite

**Emociones**:
The artistic name the piece uses for the weather parameters when it shows them to listeners.
