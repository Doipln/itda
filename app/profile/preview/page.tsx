"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Check, MapPin, Instagram, BookOpen, Youtube, X, ChevronLeft, ChevronRight } from "lucide-react"

export default function ProfilePreviewPage() {
  const router = useRouter()
  const [previewData, setPreviewData] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("소개")
  const [isImageModalOpen, setIsImageModalOpen] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    const savedData = localStorage.getItem("profile_preview_data")
    if (savedData) {
      setPreviewData(JSON.parse(savedData))
    }
  }, [])

  if (!previewData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-500">데이터를 불러오는 중...</p>
      </div>
    )
  }

  const getCategoryTags = (categories: string[]) => {
    if (!categories || categories.length === 0) return ["라이프스타일", "일상", "콘텐츠"]
    const categoryMap: { [key: string]: string[] } = {
      뷰티·화장품: ["뷰티", "메이크업", "스킨케어"],
      패션·스타일: ["패션", "스타일링", "OOTD"],
      푸드·맛집: ["맛집", "요리", "레시피"],
      여행·숙박: ["여행", "맛집", "관광"],
      라이프스타일: ["라이프스타일", "일상", "브이로그"],
      육아·키즈: ["육아", "베이비", "맘스타그램"],
      반려동물: ["반려동물", "펫스타그램", "케어"],
      헬스·피트니스: ["헬스", "운동", "다이어트"],
      게임·테크: ["테크", "리뷰", "가젯"],
      일상·브이로그: ["일상", "브이로그", "데일리"],
      기타: ["라이프스타일", "일상", "콘텐츠"],
    }
    return categoryMap[categories[0]] || ["라이프스타일", "일상", "콘텐츠"]
  }

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? previewData.portfolioFiles.length - 1 : prev - 1))
  }

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev === previewData.portfolioFiles.length - 1 ? 0 : prev + 1))
  }

  return (
    <div className="min-h-screen bg-white pb-6">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white" style={{ height: "var(--gnb-height)" }}>
        <div
          className="flex items-center justify-between h-full"
          style={{ paddingLeft: "var(--gnb-padding-x)", paddingRight: "var(--gnb-padding-x)" }}
        >
          <Button variant="ghost" className="flex items-center h-9 px-1" onClick={() => router.back()}>
            <ArrowLeft className="w-6 h-6 text-black" />
            <span className="text-base text-black">프로필 미리보기</span>
          </Button>
        </div>
      </div>

      <main className="px-4 py-3 space-y-6">
        {/* Profile Header */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="overflow-hidden border-2 border-gray-200 relative bg-gray-100 flex-shrink-0 w-30 h-24 rounded-2xl">
              <div
                className="absolute left-1/2 top-1/2"
                style={{
                  width: "320px",
                  height: "256px",
                  transform: "translate(-50%, -50%)",
                  transformOrigin: "center",
                }}
              >
                <div
                  className="w-full h-full relative overflow-hidden"
                  style={{
                    transform: `translate(${previewData.savedImagePosition.x * 0.5}px, ${previewData.savedImagePosition.y * 0.5}px) scale(${previewData.savedImageScale})`,
                    transformOrigin: "center",
                  }}
                >
                  <img
                    src={previewData.avatar || "/placeholder.svg"}
                    alt="Profile preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-1 text-left">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-black">{previewData.influencerNickname || "닉네임"}</h2>
                {previewData.isInstagramVerified && (
                  <div className="w-5 h-5 bg-[#7b68ee] rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white stroke-[3]" />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 text-sm text-gray-400">
                <MapPin className="w-4 h-4" />
                <span>{previewData.activityRegion || "활동 지역"}</span>
              </div>

              {previewData.selectedCategories && previewData.selectedCategories.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {getCategoryTags(previewData.selectedCategories).map((tag: string, index: number) => (
                    <div key={index} className="px-2 py-0 bg-gray-100 rounded-md">
                      <span className="text-xs text-gray-600">{tag}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3 mt-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-left">
                <div className="text-sm font-semibold text-[#7b68ee]">팔로워 수</div>
                <div className="text-xl font-bold text-black">-</div>
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-[#7b68ee]">게시물 수</div>
                <div className="text-xl font-bold text-black">-</div>
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-[#7b68ee]">평균 참여율</div>
                <div className="text-xl font-bold text-black">-</div>
              </div>
              <div className="text-left">
                <div className="text-sm font-semibold text-[#7b68ee]">평균 좋아요</div>
                <div className="text-xl font-bold text-black">-</div>
              </div>
            </div>
          </div>

          {previewData.profileHashtags && previewData.profileHashtags.length > 0 && (
            <div className="space-y-2 mt-5">
              <p className="text-sm text-gray-600">
                {previewData.influencerNickname || "인플루언서"}님이 자주 사용하는 해시태그에요.
              </p>
              <div className="flex gap-2 flex-wrap">
                {previewData.profileHashtags.map((hashtag: string, index: number) => (
                  <div key={index} className="px-3 py-1 bg-blue-50 rounded-full">
                    <span className="text-sm text-blue-500">{hashtag}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Social Media Buttons */}
        {(previewData.instagramId ||
          (previewData.additionalPlatforms && previewData.additionalPlatforms.length > 0)) && (
          <div className="space-y-2">
            {previewData.instagramId && (
              <button className="w-full h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center gap-2">
                <Instagram className="w-5 h-5 text-[#E4405F]" />
                <span className="font-medium text-gray-700">인스타그램 바로가기</span>
              </button>
            )}

            {previewData.additionalPlatforms &&
              previewData.additionalPlatforms.map(
                (platform: any, index: number) =>
                  platform.url &&
                  platform.type && (
                    <button
                      key={index}
                      className="w-full h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center gap-2"
                    >
                      {platform.type === "블로그" && <BookOpen className="w-5 h-5 text-green-600" />}
                      {platform.type === "유튜브" && <Youtube className="w-5 h-5 text-red-600" />}
                      <span className="font-medium text-gray-700">{platform.type} 바로가기</span>
                    </button>
                  ),
              )}
          </div>
        )}

        {/* Tabs */}
        <div className="sticky z-40 bg-white">
          <div className="relative border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab("소개")}
                className={`flex-1 py-2 text-center text-sm font-medium transition-colors ${
                  activeTab === "소개" ? "text-black" : "text-gray-400"
                }`}
              >
                소개
              </button>
              <button
                onClick={() => setActiveTab("경력")}
                className={`flex-1 py-2 text-center text-sm font-medium transition-colors ${
                  activeTab === "경력" ? "text-black" : "text-gray-400"
                }`}
              >
                경력
              </button>
            </div>
            <div
              className="absolute bottom-0 h-0.5 bg-[#7b68ee] transition-transform duration-300 ease-out"
              style={{
                width: "50%",
                transform: activeTab === "소개" ? "translateX(0)" : "translateX(100%)",
              }}
            />
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "소개" && (
          <div className="space-y-6">
            {previewData.bio && (
              <div className="space-y-2">
                <h3 className="font-semibold text-black">인플루언서 소개</h3>
                <div className="rounded-2xl border border-gray-100 px-5 py-3">
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{previewData.bio}</p>
                </div>
              </div>
            )}

            {previewData.portfolioFiles && previewData.portfolioFiles.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-black">포트폴리오</h3>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {previewData.portfolioFiles.map((file: any, index: number) => (
                    <div
                      key={index}
                      className="rounded-2xl overflow-hidden aspect-[9/16] flex-shrink-0 w-32 border border-gray-100 cursor-pointer"
                      onClick={() => {
                        setCurrentImageIndex(index)
                        setIsImageModalOpen(true)
                      }}
                    >
                      {file.type === "video" ? (
                        <video src={file.url} className="w-full h-full object-cover" />
                      ) : (
                        <img
                          src={file.url || "/placeholder.svg"}
                          alt={`Portfolio ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "경력" && (
          <div className="space-y-4">
            <div className="text-center py-12 text-gray-400">
              <p>경력 정보가 없습니다</p>
            </div>
          </div>
        )}
      </main>

      {/* Image Modal */}
      {isImageModalOpen && previewData.portfolioFiles && previewData.portfolioFiles.length > 0 && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
          onClick={() => setIsImageModalOpen(false)}
        >
          <button
            onClick={() => setIsImageModalOpen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="relative w-full h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {previewData.portfolioFiles[currentImageIndex].type === "video" ? (
              <video
                src={previewData.portfolioFiles[currentImageIndex].url}
                className="max-w-full max-h-full object-contain"
                controls
              />
            ) : (
              <img
                src={previewData.portfolioFiles[currentImageIndex].url || "/placeholder.svg"}
                alt={`Portfolio ${currentImageIndex + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            )}

            {previewData.portfolioFiles.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 rounded-full p-2"
                >
                  <ChevronLeft className="w-6 h-6 text-white" />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 rounded-full p-2"
                >
                  <ChevronRight className="w-6 h-6 text-white" />
                </button>
              </>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm">
              {currentImageIndex + 1} / {previewData.portfolioFiles.length}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
