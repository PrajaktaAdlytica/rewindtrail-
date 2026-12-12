<dialog class="entrance" id="entrance" aria-label="Cinematic introduction">
  <button class="entrance-surface" type="button" aria-label="Skip cinematic introduction" autofocus></button>
</dialog>
<script src="assets/entrance.js"></script>
<section id="film" aria-label="Follow a supplier splice from the parent roll to its inspection record"><div class="cinema">
  <div class="screen" aria-hidden="true">
    <div class="reel-camera"><img class="hall-extension" alt="" aria-hidden="true"><video id="case-film" muted playsinline preload="none" tabindex="-1" poster="assets/roll.webp"><source data-src="assets/rewind.mp4" type="video/mp4"></video></div>
    <img class="still-frame" src="assets/roll.webp" alt="">
    <div class="witness"><i></i><span>S1 &nbsp;/&nbsp; P17</span></div>
  </div>
  <div class="shade" aria-hidden="true"></div>
  <div class="narrative">
    <div class="beat" data-beat="0">
      <p class="eyeline">Splice Disposition</p><h1>Follow the<br><em>splice.</em></h1>
      <p class="deck">Trace each splice through every rewind and slit.</p><div class="hero-actions"><a class="btn pearl" href="demo/index.html">Explore the demo ↗</a><a class="textlink" href="pilot/index.html">Request a paid pilot</a></div>
    </div>
    <div class="beat" data-beat="1" aria-hidden="true">
      <p class="eyeline">Parent roll P17</p><h2>Over the<br><em>guide.</em></h2>
      <p class="deck">The red seam travels with the film. Watch it peel off the parent roll and cross the guides.</p>
    </div>
    <div class="beat" data-beat="2" aria-hidden="true">
      <p class="eyeline">Inspection map · S1</p><h2>160 <em>metres.</em></h2>
      <p class="deck">The parent map measures from the original head. Each daughter roll must be checked from its own delivery end.</p>
      <a class="ticket" href="#records">Inspect the source records <span aria-hidden="true">↘</span></a>
    </div>
  </div>
  <div class="transport" aria-label="Case film controls">
    <button id="play" type="button" aria-label="Play case film" title="Play case film"><span class="player-icon" aria-hidden="true">▶</span></button>
    <div class="chapters" role="group" aria-label="Film chapters">
      <button type="button" data-index="0" aria-current="step"><i></i><span>Unwind</span></button>
      <button type="button" data-index="1"><i></i><span>Transfer</span></button>
      <button type="button" data-index="2"><i></i><span>Register</span></button>
    </div>
    <span class="scrollcue">Scroll to trace <span aria-hidden="true">↓</span></span>
  </div>
</div><span id="handoff" aria-hidden="true"></span></section>
