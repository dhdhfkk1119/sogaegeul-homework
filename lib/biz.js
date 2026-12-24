// only와 skip은 한 카테고리에 섞인 다른 업종의 질문(택배, 마사지, 유학원 등)을 가려낸다.
// 주소 이름과 GenRank.com 카테고리 key. draft는 화면에 '예시'라고 밝히고 쓰는 지어낸 소개글이다.
module.exports = [
  { path: "cafe", name: "카페", key: "places-cafes", draft: "바다가 보이는 작은 카페입니다. 창가 자리에서 조용한 분위기를 즐겨보세요. 매일 아침 구운 디저트를 준비합니다." },
  { path: "restaurant", name: "식당", key: "places-dining", draft: "주문하면 그때 짓는 솥밥집입니다. 정성껏 만든 반찬과 함께 냅니다. 가족 모임으로도 좋습니다." },
  { path: "beauty", name: "미용실과 뷰티숍", key: "services-beauty", only: /hair|barber|nail|skincare/, draft: "한 분 한 분에게 집중하는 1인 미용실입니다. 편안한 공간에서 어울리는 머리를 찾아드립니다." },
  { path: "fitness", name: "운동 시설", key: "services-fitness", draft: "운동이 처음인 분도 부담 없이 시작하는 곳입니다. 넓은 공간과 다양한 기구가 있습니다." },
  { path: "academy", name: "학원과 교습소", key: "services-education", skip: /study-abroad|education-best-general/, draft: "아이의 속도에 맞춰 가르치는 동네 학원입니다. 소수 인원으로 꼼꼼하게 봐드립니다." },
  { path: "study-cafe", name: "스터디카페", key: "places-study-cafes", draft: "집중하기 좋은 조용한 스터디카페입니다. 넓은 좌석과 무료 음료가 있습니다." },
  { path: "moving", name: "이사 업체", key: "services-logistics", only: /moving/, draft: "내 짐처럼 옮기는 이사 업체입니다. 원룸부터 가정 이사까지 친절하게 도와드립니다." }
];
