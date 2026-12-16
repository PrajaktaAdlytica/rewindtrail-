module.exports = function team(full = false) {
  const roles = [
    {
      "role": "Mill operations",
      "bio": "Where did the splice enter the roll? We start with the supplier ticket and the marks an operator can see on the reel.",
      "photo": "~/assets/portraits/mill-operations.webp"
    },
    {
      "role": "Roll genealogy",
      "bio": "Each rewind can reverse the measured direction. We follow that change through the slit plan to the rolls that shipped.",
      "photo": "~/assets/portraits/roll-genealogy.webp"
    },
    {
      "role": "Shipment review",
      "bio": "We compare the affected rolls with the customer’s restrictions and flag any missing evidence for the reviewer.",
      "photo": "~/assets/portraits/shipment-review.webp"
    }
  ]
  const heading = full ? 'h1' : 'h2'
  const subheading = full ? 'h2' : 'h3'
  return `<section class="people-study ${full ? 'people-page' : 'people-preview'}" aria-label="RewindTrail team">
    <div class="people-wrap">
      <div class="people-heading">
        <p class="people-label">RewindTrail team</p>
        <${heading}>From the mill to dispatch</${heading}>
      </div>
      <div class="people-row">
        ${roles.map(({role, bio, photo}) => `
          <article>
            <div class="people-photo"><img src="${photo}" alt="" width="502" height="502" loading="lazy" decoding="async"></div>
            <div class="people-text">
              <${subheading}>${role}</${subheading}>
              ${full ? `<p>${bio}</p>` : ''}
            </div>
          </article>`).join('')}
      </div>
      <div class="people-tail">
        <small>Illustrative portraits</small>
        <a href="${full ? '~/demo/' : '~/team/'}">${full ? 'Trace a splice through the review desk' : 'Explore the team'} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>`
}
