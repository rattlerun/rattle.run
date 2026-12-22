Some things shouldn’t be forgotten, like a parcel that someone is waiting for. In Rattle, you can’t throw a value away unless its type allows it. `Parcel` doesn’t, so every parcel has to be used up.

This program makes a parcel and never delivers it.

[example]

## Letting a value go

`#[derive(Drop)]` above a type says that its values can be thrown away. You’ll see it on most types in this guide. In Rust, every type works like that.

## Using a value up

`let Parcel { address } = parcel` takes the parcel apart. Afterwards there’s an address, but no parcel.
