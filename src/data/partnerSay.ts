import { PAYBACK_DAYS, STAKE_TIERS } from './stakes';

// A partner's say (docs/LIVING_WORLD.md, milestone 4: businesses). Put money into a trade (data/stakes.ts) and its keeper brings you what they can't settle
// by themselves. You say one thing or the other, and a day or more later you hear how it went. `then` is how it went; `pay` is what it put in your hand, in
// weeks of your own share; `cost` is marks out of your pocket when you say it. Two each, then your name goes up over the door with theirs.

export interface Say { say: string; then: string; pay?: number; cost?: number; gift?: [string, number] }
export interface Matter { ask: string; a: Say; b: Say }

/** Real days between one matter and the next, and before you hear how it went. */
export const SAY_EVERY = 2;
export const weeks = (tier: number, n: number): number => Math.round((STAKE_TIERS[tier] / PAYBACK_DAYS) * 7 * n);

export const MATTERS: Record<string, [Matter, Matter]> = {
  biz_hester: [
    { ask: 'The Charter Arms wants forty bottles by Friday. I’ve got forty. It isn’t ready. It will be in spring.',
      a: { say: 'Sell it. They won’t know.', then: 'They didn’t know. They’ve asked for forty more of the same, and I can’t make it that bad twice.', pay: 0.6 },
      b: { say: 'Keep it till it’s ready.', then: 'They went to Fallow Hill. Then they came back and said sorry. I’ve put the price up.', pay: 0.9 } },
    { ask: 'My nephew wants a job. He’s afraid of wasps, ladders and grapes.',
      a: { say: 'Give him one. He’s family.', then: 'He does the accounts now. He found out we’d been undercharging since my grandmother. Nobody’s afraid of him but me.', pay: 0.8 },
      b: { say: 'Tell him no.', then: 'He’s gone to sea. He writes that there are no wasps. He sent you this. I don’t know why you.', gift: ['conch_chowder', 2] } },
  ],
  biz_simeon: [
    { ask: 'A man from Gullmouth says my label’s dull. He’d paint me a new one. There’d be a swan on it.',
      a: { say: 'Have the swan.', then: 'We’ve sold out. People buy it for the swan. One of them had it framed with the wine still in.', pay: 0.9 },
      b: { say: 'It’s wine. Leave it dull.', then: 'I said my partner hates swans. Word got round. The bird people have stopped coming, and it’s very peaceful.', pay: 0.3 } },
    { ask: 'The bottom wall’s coming down. I can mend it myself, slowly, or pay three lads from the village.',
      a: { say: 'Pay the lads. I’ll put in 60 marks.', cost: 60, then: 'Done in a day, and straight. They found my father’s spade in it. He’d always said it was stolen.', pay: 0.9 },
      b: { say: 'Mend it slowly.', then: 'I’ve done a yard. It’s a good yard. I go and look at it in the evenings.', pay: 0.2 } },
  ],
  biz_ned: [
    { ask: 'I’ve brewed a beer so strong that the first taster proposed to the second. Do I sell it?',
      a: { say: 'Sell it. By the thimble.', then: 'It’s gone. So is some of the fence. They’re getting married at Harvest Home, and I’m doing the beer. The weak one.', pay: 0.9 },
      b: { say: 'Water it down.', then: 'I watered it twice. It’s called Partner’s Advice. It’s very popular with people who have to work after.', pay: 0.6 } },
    { ask: 'The Charter’s man wants to measure my barrels. They’re right. I just don’t like him measuring them.',
      a: { say: 'Let him measure.', then: 'They were all over. I’ve been giving away a pint in every forty since I took it on. He’s very sorry. So am I.', pay: 0.7 },
      b: { say: 'Give him a drink first.', then: 'He measured the first barrel six times and the dog once. We’ve passed. So’s the dog.', pay: 0.5 } },
  ],
  biz_ruth: [
    { ask: 'A cow’s got into the ripening room and licked a whole shelf. It tastes better. Do I tell people?',
      a: { say: 'Tell them everything.', then: 'I called it Cow’s Choice. They’re fighting over it. She gets a bucket of oats and won’t look at the other girls.', pay: 1 },
      b: { say: 'Say nothing. Wash the shelf.', then: 'I washed it, and she’s not spoken to me since. She didn’t speak before, but you can tell.', pay: 0.2 } },
    { ask: 'Old Bramble’s stopped milking. She’s fourteen. The butcher’s asked twice.',
      a: { say: 'Let her have the top field.', then: 'She’s up there now. The young ones follow her about and come in full. I think she’s telling them things.', pay: 0.6 },
      b: { say: 'It’s a dairy. Sell her.', then: 'I sold her to the butcher. He’s put her in his own orchard. He says it’s till she’s fatter. He’s said it for days.', pay: 0.5 } },
  ],
  biz_tobias: [
    { ask: 'A lady’s ordered a glass slipper. One. I asked about the other foot, and she said to mind my business.',
      a: { say: 'Make the one.', then: 'She paid double. Then a man came round asking who’d bought it. I said I’d a partner who handles that. So that’s you.', pay: 1 },
      b: { say: 'Make two. She’ll need it.', then: 'She took them both and cried a bit. She’s dancing at Midsummer. I’ve told her it’s glass.', pay: 0.6 } },
    { ask: 'My mother says the lamps are too bright now, and nobody’s looked well at supper since Lantern Wake.',
      a: { say: 'Smoke the glass a bit.', then: 'Everybody looks ten years younger, and they can’t see the soup. She’s taken four.', pay: 0.8 },
      b: { say: 'Light’s light.', then: 'Mother’s put a stocking over hers. Half of Ansbury’s doing it. I’m selling the stockings.', pay: 0.5 } },
  ],
  biz_agnes: [
    { ask: 'One hive’s moved into the post box. The postman’s very brave about it, but he’s only the one face.',
      a: { say: 'Move them. Gently.', then: 'They came home on a broom handle, singing. The postman’s had a jar. He can open both eyes now.', pay: 0.5 },
      b: { say: 'Move the post box.', then: 'The Charter said no, then came to look. We’ve a new post box now. That hive’s the best of the forty.', pay: 0.8 } },
    { ask: 'I have to tell the bees I’ve taken a partner. They’ll want to know what you’re like.',
      a: { say: 'Tell them I’m fair.', then: 'They thought about it. They’ve swarmed on your side of the garden. That’s a yes.', pay: 0.6 },
      b: { say: 'Tell them I’m rich.', then: 'They’ve started a second storey in every hive. I hope you’re rich.', pay: 0.7 } },
  ],
  biz_silas: [
    { ask: 'The smoke’s blowing over somebody’s washing. She’s been round. She smells lovely, but she’s very angry.',
      a: { say: 'Build the chimney up. Here’s 50 marks.', cost: 50, then: 'It goes right over her now and comes down on Gullmouth. They think it’s weather. And the fire draws better.', pay: 0.8 },
      b: { say: 'Give her kippers.', then: 'She took them. Now she hangs out a clean sheet whenever she’s run out. We have an understanding.', pay: 0.4 } },
    { ask: 'I could smoke a cheese. Nobody’s asked me to. I lie awake, and I think about smoking a cheese.',
      a: { say: 'Smoke the cheese.', then: 'I did it. Keziah Mardle walked four miles to shout at me, tasted it, and ordered sixty.', pay: 1 },
      b: { say: 'You sell fish.', then: 'I sell fish. You’re right. I’ve slept. I had a dream about a ham, but it’s passed.', pay: 0.3 } },
  ],
  biz_abel: [
    { ask: 'Somebody in Ansbury wants boots that don’t smell of here. I’d have to air them a month.',
      a: { say: 'Air them a month.', then: 'They’re up in the elm. So’s everybody else’s now, it’s the fashion. The crows are wearing one.', pay: 0.7 },
      b: { say: 'Charge extra for the smell.', then: 'I called it country finish. He’s ordered a coat. His wife’s moved into the other room, and he’s thanked me for that too.', pay: 0.9 } },
    { ask: 'The boy left the gate open, and a hundred hides have gone down the river. He says he shut it.',
      a: { say: 'Let him off. Everybody does it once.', then: 'He went down the bank all night with a hook. He got ninety-one. I’d not have asked him to.', pay: 0.7 },
      b: { say: 'Take it out of his wages.', then: 'He paid it. Then we found the latch was broken. He’s been very polite to me. I don’t care for it.', pay: 0.4 } },
  ],
  biz_morag: [
    { ask: 'The angels have had more than their share out of cask nine. I think it’s an angel called Duncan.',
      a: { say: 'Lock the store.', then: 'I locked it with Duncan inside. He says he’s very sorry. He’s said it in three voices, and one of them sang.', pay: 0.5 },
      b: { say: 'Put Duncan in charge of it.', then: 'He’s never touched a drop since. He won’t let me have any either. He wants it in writing.', pay: 0.8 } },
    { ask: 'I’ve one cask from my grandmother’s day. Forty years. A man’s offered more than the house cost.',
      a: { say: 'Sell it.', then: 'He’s put it under glass. He’ll never open it. That’s your part. I’ve mended the roof, and I don’t look at the gap.', pay: 1.2 },
      b: { say: 'Open it.', then: 'We opened it. The whole glen came. I couldn’t tell you what it was like. I kept you the end.', gift: ['keir_whisky', 4] } },
  ],
  biz_perrin: [
    { ask: 'The Charter’s planting a straight road, and it goes through my best tree. They’ve offered me money. And a plaque.',
      a: { say: 'Take the money.', then: 'They’d cut one branch when the saw broke. They’ve gone round it. They’ve left me the money and the plaque.', pay: 0.9 },
      b: { say: 'Sit in the tree.', then: 'I sat in it two nights. The road’s got a bend now. People stop at the bend and buy cider.', pay: 0.9 } },
    { ask: 'The rough’s dissolved a tankard. Pewter. I’m only mentioning it.',
      a: { say: 'Put that on the sign.', then: 'We’ve never been busier. They bring their own tankards, to see. I sell them a new one after.', pay: 1 },
      b: { say: 'Change the recipe.', then: 'I took out the thing that did it. I shan’t say what it was. The slugs have come back, so that was that, then.', pay: 0.4 } },
  ],
  perrin: [
    { ask: 'The Charter wants to move us all a yard to the left, so the stalls line up. I’ve been here since before there was a line.',
      a: { say: 'Move a yard.', then: 'I’m in the sun now. I’ve sold more in two days than in a week, and I’ve caught it on the nose.', pay: 0.8 },
      b: { say: 'Don’t move.', then: 'Everybody else did. So now I stick out, and people walk into me. They feel they’ve got to buy something.', pay: 0.8 } },
    { ask: 'A man’s selling the same as me, two stalls along, for a mark less. It’s my stuff. He buys it off me.',
      a: { say: 'Stop selling to him.', then: 'He’s gone into hats. He’s doing very well. I wish I’d gone into hats.', pay: 0.5 },
      b: { say: 'Put his price up.', then: 'He still sells it a mark under. I make more off him than off everybody else. I’ve sent him a card.', pay: 0.9 } },
  ],
  bett: [
    { ask: 'The Navy owes us since spring. I can send a letter, or I can send my sister.',
      a: { say: 'Send a letter.', then: 'They answered. It’s being looked at by somebody who’s at sea. They did send a tenth, and a pencil.', pay: 0.3 },
      b: { say: 'Send your sister.', then: 'Paid in full by noon. An officer carried it up the hill himself. He asked if she was coming back. He didn’t say which way he meant it.', pay: 1 } },
    { ask: 'I’ve a mile of rope somebody made too thin. It’ll hold washing. It won’t hold a ship.',
      a: { say: 'Sell it for washing.', then: 'Every yard in Gullmouth’s got a line up. You can’t see the harbour for shirts. The gulls are furious.', pay: 0.8 },
      b: { say: 'Plait it into thick rope.', then: 'Three weeks of evenings, they said. Then old Hob’s mother did it in two nights. It’d hold the harbour. She wants a job.', pay: 0.7 } },
  ],
  gerens_tonkin: [
    { ask: 'I’ve made a thing. It goes round, and it’s very well made. I don’t know what it’s for.',
      a: { say: 'Sell it as an ornament.', then: 'The Assay bought one, and now every office has to have one. Somebody’s asked for it to go the other way.', pay: 1 },
      b: { say: 'Keep going till it’s for something.', then: 'It peels potatoes. It took me two days to find out. I had to put a potato near it by accident.', pay: 0.6 } },
    { ask: 'The Kilnfolk want to pay in crystal. It’s worth more than marks. It hums, though.',
      a: { say: 'Take the crystal.', then: 'I sold it on for half as much again. I’d got used to the hum. I keep a bit under the bed.', pay: 0.9 },
      b: { say: 'Marks only.', then: 'They brought marks. All ones, in a wheelbarrow. They counted it out on the step, and they enjoyed it.', pay: 0.5 } },
  ],
  nan: [
    { ask: 'The roof still leaks over the best table. I could mend it, or I could put a bucket on the table and call it the Rain Seat.',
      a: { say: 'Mend it. Take 80 marks.', cost: 80, then: 'It’s dry. Somebody asked where the drip had gone. They’d been coming in for the drip. They’ve stayed for the pie.', pay: 1 },
      b: { say: 'The Rain Seat.', then: 'It’s booked till Midsummer. Courting couples. One umbrella. I don’t ask, I just empty the bucket.', pay: 0.8 } },
    { ask: 'There’s a fellow who’s sat in the corner since noon on Tuesday with one small beer. He’s no trouble. That’s the trouble.',
      a: { say: 'Ask him to buy another or go.', then: 'He said he’d forgotten he was here. He bought a round for the room. Then he forgot and sat down again.', pay: 0.7 },
      b: { say: 'Let him sit.', then: 'He writes. We’re in it. It’s a book about a man who’s left alone in a pub, and people come in to look at the corner.', pay: 0.8 } },
  ],
  morwen: [
    { ask: 'A crew’s drunk the cellar dry, and they’ve no money. They’ve offered me an anchor.',
      a: { say: 'Take the anchor.', then: 'It’s by the door. They couldn’t leave without it, so they came back with the money. I’m keeping it in mind for next time.', pay: 0.8 },
      b: { say: 'Let them wash up.', then: 'You’ve never seen glasses like it. They did the windows, they did the stairs. One of them’s stayed. He sings while he mops.', pay: 0.6 } },
    { ask: 'They’ve started telling a ghost story about my back room. There’s no ghost. It’s the pipe.',
      a: { say: 'Don’t mend the pipe.', then: 'Full every night. They pay extra to sit in there. I went in on Sunday to turn it off, and it was off already.', pay: 1 },
      b: { say: 'Mend the pipe.', then: 'It’s mended. They still hear it. I’ve told them it’s mended, and that’s made it worse. Or better. Look at the till.', pay: 0.9 } },
  ],
  loveday_hocking: [
    { ask: 'The Works want to drink on tick till payday. Payday’s moved twice.',
      a: { say: 'Let them have it.', then: 'Payday came. Every one of them paid, and the boiler shift mended my stove without being asked. It does toast now.', pay: 0.8 },
      b: { say: 'No pay, no beer.', then: 'They went dry for two days, and the hooter went off in tune. The Works paid them that night. They blame you. They’re drinking your health.', pay: 0.7 } },
    { ask: 'Somebody’s left a spanner behind, and it’s bigger than the door. I don’t know how it got in.',
      a: { say: 'Hang it over the bar.', then: 'It’s the sign now. Six people have come in to say it’s theirs, and they all bought a drink while they thought about it.', pay: 0.9 },
      b: { say: 'Find whose it is.', then: 'It was Engine Four’s. They took the wall out to get it. They’ve put back a better wall, with a window in.', pay: 0.5 } },
  ],
  pere_coll: [
    { ask: 'The Assembly’s put a tax on bread with a hole in. Mine has a hole in. That’s what it’s called.',
      a: { say: 'Fill the hole.', then: 'With a sardine. It’s all they’ll eat now. The Assembly’s talking about a tax on sardines with bread round.', pay: 1 },
      b: { say: 'Sell the hole separately.', then: 'The bread’s taxed. The hole’s free, and you have to take one with the other. The Assembly’s had two meetings. They were hungry meetings.', pay: 0.7 } },
    { ask: 'My oven wants a new floor. I can shut for two days, or I can bake on a bad floor.',
      a: { say: 'Shut, and do it right.', then: 'Two days, and there was a line to the fountain when I opened. They’d had to eat at home. They’ve promised never to do it again.', pay: 0.9 },
      b: { say: 'Bake on.', then: 'Every loaf’s got a dent in. They think it’s for the olive oil. I’ve said that it is.', pay: 0.6 } },
  ],
  ada_moss: [
    { ask: 'The honey’s slow getting down the stair. My boy wants to lower it on a rope. It’s a very long way to drop honey.',
      a: { say: 'Use the rope.', then: 'Four hundred pots down, and one fast. There’s a man down there with no eyebrows, and he’s very well liked by wasps. We’ve said sorry.', pay: 0.9 },
      b: { say: 'Keep to the stair.', then: 'The carriers stop to rest at every landing and sell a pot to whoever’s sat there. It hardly reaches the bottom. They pay, though.', pay: 0.7 } },
    { ask: 'The bees have found a flower that I can’t. The honey’s come out blue.',
      a: { say: 'Sell it blue.', then: 'The mages took the lot and won’t say why. I had some on toast. I could see round the corner till dinner.', pay: 1 },
      b: { say: 'Find out what it is first.', then: 'It’s bilberries. Somebody left a pie on a wall. I’ve mixed it in, and it’s only a bit sad-looking.', pay: 0.4 } },
  ],
};
