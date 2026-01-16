export function calculateInfluencerProfileCompletion(): number {
  let completion = 0
  const totalSteps = 8
  const details: Record<string, boolean> = {}

  // Check if user has set their nickname
  const hasNickname = !!localStorage.getItem("influencer_nickname")
  details.nickname = hasNickname
  if (hasNickname) {
    completion++
  }

  // Check if user has set their avatar
  const avatarValue = localStorage.getItem("user_avatar")
  const hasAvatar = avatarValue && avatarValue !== "/placeholder.svg"
  details.avatar = !!hasAvatar
  if (hasAvatar) {
    completion++
  }

  // Check if user has set their category
  const hasCategory = !!localStorage.getItem("influencer_category")
  details.category = hasCategory
  if (hasCategory) {
    completion++
  }

  // Check if user has set their bio
  const hasBio = !!localStorage.getItem("influencer_bio")
  details.bio = hasBio
  if (hasBio) {
    completion++
  }

  // Check if user has added hashtags
  const hashtags = JSON.parse(localStorage.getItem("influencer_profile_hashtags") || "[]")
  const hasHashtags = hashtags.length > 0
  details.hashtags = hasHashtags
  if (hasHashtags) {
    completion++
  }

  // Check if user has added portfolio files
  const portfolioFiles = JSON.parse(localStorage.getItem("influencer_portfolio_files") || "[]")
  const hasPortfolio = portfolioFiles.length > 0
  details.portfolio = hasPortfolio
  if (hasPortfolio) {
    completion++
  }

  // Check if user has set activity rate
  const hasActivityRate = !!localStorage.getItem("influencer_activity_rate")
  details.activityRate = hasActivityRate
  if (hasActivityRate) {
    completion++
  }

  // Check if user has set region
  const hasRegion = !!localStorage.getItem("influencer_region")
  details.region = hasRegion
  if (hasRegion) {
    completion++
  }

  const percentage = Math.round((completion / totalSteps) * 100)

  console.log("[v0] Profile completion details:", {
    completion: `${completion}/${totalSteps}`,
    percentage: `${percentage}%`,
    ...details,
  })

  return percentage
}
