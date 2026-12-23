// Rude-word filter for procedural names (our own implementation of how the game
// behaves). Walk the name once; where a listed pattern starts, swap one letter
// for a random one from that pattern's choices, using one PRNG draw per hit.
// The list is stored encoded only so the words aren't readable in the source.
const RULES = atob(
  'YW5hbCwxLHRkd3p4O2FudXMsMSx0ZHd6eDthc3MsMCxlbztiaXRjaCwzLGFvO2Jsb3csMCxjYW9nO2JvbmVyLDAsbHZzejtj' +
  'bGl0LDMsY3Bmbjtjb2NrLDAsc21sdGg7Y3VjaywzLGFlaW91O2N1bSwwLHJnc247Y3VudCwxLGVpbztkaWNrLDIsYWVvbDtk' +
  'b25nLDMsdGVvO2ZhZywwLG5tdHo7ZmVsY2gsMCxuamttcDtmdWNrLDAsemxidztnb29rLDMsbG5yYjtoaXRsZXIsMCx2bXBs' +
  'O2hvbW8sMSxlaXU7aml6eiwwLHpyd2w7a2lrZSwyLHJibDtrdW50LDMsYWVvO2xvdmUsMixtcGJ0O21pbmdlLDMsYW1sejtt' +
  'b25nLDMsYW9paztuYXppLDAscnl2bjtuZWdyLDAscnZsdDtuaWcsMCxydnhiO29yZ3ksMix2bG9zO3BhZWRvLDAsdG12cztw' +
  'YWtpLDIsbnRyO3BlZG8sMCx0bXZzO3BlbmlzLDAsa2xzcjtwaXNzLDIsY29rbDtwb3JuLDAsdHZicjtwcmljaywwLHN0YmM7' +
  'cHVzcywwLGJyc2w7cXVlZSwyLG5scjtyYXBlLDIsY255cztzZW1lbiwyLHR6cnY7c2V4LDAsdGRycDtzaGFnLDMsbm1sO3No' +
  'aXQsMyxudnNsO3NsYWcsMyxkbnZ5O3NsdXQsMixhZW87c3BheiwzLG5scjtzcGljLDMsbmxyO3NwdW5rLDEsbGg7dGFyZCww' +
  'LGpjZ3d6O3RpdCwyLG5tYmM7dHVyZCwzLG5idHA7dHdhdCwxLGVoaTt3YW5rLDMsYWVpO3dob3JlLDAsY3NhO3dvZywwLGNz' +
  'bHY7d29wLDAsY3NsZA=='
).split(';').map((r) => { const [p, at, c] = r.split(','); return [p, Number(at), c]; });

export function filterName(name, rng) {
  let s = name;
  for (let i = 0; i < s.length; i++) {
    for (const [pattern, at, choices] of RULES) {
      if (!s.startsWith(pattern, i)) continue;
      const c = choices[rng.random(choices.length)];
      s = s.slice(0, i + at) + c + s.slice(i + at + 1);
      break;
    }
  }
  return s;
}
