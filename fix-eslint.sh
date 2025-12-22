#!/bin/bash

# Fix Layout.tsx - unused variable
sed -i 's/const \[userProfileData, setUserProfileData\]/const [, setUserProfileData]/' src/components/layout/Layout.tsx

# Fix CreativeConfigPanel.tsx - replace label with div
sed -i 's/<label className="text-sm md:text-lg font-black text-white uppercase tracking-\[0.3em\]">Strategy Vibe<\/label>/<div className="text-sm md:text-lg font-black text-white uppercase tracking-[0.3em]">Strategy Vibe<\/div>/' src/components/modals/CreativeConfigPanel.tsx
sed -i 's/<label className="text-sm md:text-lg font-black text-white uppercase tracking-\[0.3em\]">Aspect Ratio<\/label>/<div className="text-sm md:text-lg font-black text-white uppercase tracking-[0.3em]">Aspect Ratio<\/div>/' src/components/modals/CreativeConfigPanel.tsx
sed -i 's/<label className="text-sm md:text-lg font-black text-white uppercase tracking-\[0.3em\]">Rendering Core<\/label>/<div className="text-sm md:text-lg font-black text-white uppercase tracking-[0.3em]">Rendering Core<\/div>/' src/components/modals/CreativeConfigPanel.tsx

echo "ESLint fixes applied!"
