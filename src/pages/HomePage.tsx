import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Layout } from '../components/layout';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [whatsNewScrollPos, setWhatsNewScrollPos] = useState(0);
  const whatsNewRef = useRef<HTMLDivElement>(null);

  // Handle window resize for mobile detection
  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track scroll position for What's New section
  React.useEffect(() => {
    const container = whatsNewRef.current;
    if (!container) return;

    const handleScroll = () => {
      setWhatsNewScrollPos(container.scrollLeft);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  // Recent festival templates (just images)
  const recentFestivals = [

    {
      id: 1,
      name: 'Republic Day',
      image: 'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/024d0e6c-f9d7-4b36-9780-a1cb09656e23.png',
      tag: 'republic day',
    },
    {
      id: 2,
      name: 'Pongal',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/829b6b20-7ca5-4e45-a48b-e1303fc8eb1b.png',
      tag: 'pongal',
    },
    
    {
      id: 3,
      name: 'Makar Sankranti',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/60793c69-bff7-4636-a9e8-3451c64ae90d.png',
      tag: 'makar sankranti',
    },
    {
      id: 4,
      name: 'Lohri',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/26f15343-6a56-43b8-9002-8509bbbcb60b.png',
      tag: 'lohri',
    },
    {
      id: 5,
      name: 'Republic Day',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/d3986429-ea07-4937-b85e-19402ae882cb.png',
      tag: 'republic day',
    },
    {
      id: 6,
      name: 'New year',
      image:
         'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/7fdd45a5-1878-4b5c-b99a-156f72108716.jpeg',
      tag: 'new year',
    },
    {
      id: 7,
      name: 'New Year',
      image:
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/d17d3947-3fae-47a0-a0d0-79f1f45346b8.jpeg',
      tag: 'new year',
    }
  ];

  // Category cards with colors and stacked images
  const categories = [

    {
      id: 'new-year',
      name: 'New Year',
      subtitle: 'Fresh Beginnings',
      count: '47+',
      bgColor: 'bg-gradient-to-br from-blue-500 to-blue-700',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/25a539f6-a2be-4eeb-b53c-4c46d8d50c93.jpeg',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/ba8cfd62-ffec-4c17-80a8-099d48c3c11c.jpeg',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/d17d3947-3fae-47a0-a0d0-79f1f45346b8.jpeg',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/7fdd45a5-1878-4b5c-b99a-156f72108716.jpeg',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/af54a302-46d1-4baa-b20d-f4c52779a9dc.jpeg',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f60e7193-0056-41ef-9025-8c2883da8a87.jpeg',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/c81e52dc-1a33-4c89-9097-8ac152804e85.jpeg',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/9279b1e4-ea56-4686-a787-7657e6ccb813.jpeg',
      ],
      tag: 'new year',
    },
    {
      id: 'christmas',
      name: 'Christmas',
      subtitle: 'Season of Joy',
      count: '41+',
      bgColor: 'bg-gradient-to-br from-red-500 to-red-700',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/12df17b9-8b81-5e17-a9f0-9f5c83f8fab0.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/760655d8-b683-5012-89ba-3492ef94789c.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/cba42ddd-0d5c-5ac8-a49b-55e34d4dda0c.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/c39e5492-f709-5962-916f-4b63dbc0585c.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/b46e1f8a-1d0b-5f83-a4cd-aaa1a628ce68.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/c088f3cc-4c96-57e9-abeb-649b4eebff04.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/66ac4eab-a617-5bac-86e2-e7ac8cc5a1ce.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/47022e81-919c-58ff-961f-3567651040de.png'
        
      ],
      tag: 'christmas',
    },
    {
      id: 'pongal',
      name: 'Pongal',
      subtitle: 'Tamil Harvest Festival',
      count: '30+',
      bgColor: 'bg-gradient-to-br from-green-500 to-darkgreen-700',
      images: [
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/0da3d753-a54a-4aeb-8fdd-39fdd4558cf6.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/49088c77-da75-4676-9036-105f63beb9ac.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/829b6b20-7ca5-4e45-a48b-e1303fc8eb1b.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/e19069ac-9eaf-4062-b43a-6147988c77f1.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/e105b541-27ed-4f07-8d83-8af3076b3a27.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/4b9747fe-a3ec-42cc-a0b9-6bf12b61afab.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/a612a9ce-643f-4fd5-bf0d-084a0a5d82d7.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/dae4bb79-a165-4d9f-b7a4-2d6cf399e7a3.png"
      ],
      tag: 'pongal',
    },

    {
      id: 'lohri',
      name: 'Lohri',
      subtitle: 'Festival of Bonfire',
      count: '25+',
      bgColor: 'bg-gradient-to-br from-orange-500 to-red-700',
      images: [
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/41c7c864-9c3d-4188-bbd5-1f581cfb1ddd.png",
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/68668d16-ce47-4a0c-afcd-c82b2987b257.png",
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/d552dd7d-e787-42aa-82ca-a98219e5a368.png",
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/162f20de-29a0-4542-8667-1f3d7e783eb6.png",
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/a55532e0-d3ba-4184-8fe7-95910352ba95.png",
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/29c173d8-c191-4af8-b402-92d0a824ad4a.png",
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/b9669e5b-c277-4b63-af2e-004fb0662836.png",
       "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/af2e35ae-6b18-47fa-9218-c2645cf91f45.png",
      ],
      tag: 'lohri',
    },

    {
      id: 'makar sankranti',
      name: 'Makar Sankranti',
      subtitle: 'Festival of Kites',
      count: '35+',
      bgColor: 'bg-gradient-to-br from-pink-500 to-orange-500',
      images: [
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/58e5905c-7a09-4164-bdf9-111cd70de869.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/60793c69-bff7-4636-a9e8-3451c64ae90d.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/3aa5ea31-b7a6-4585-ae07-113864fff975.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/4e844086-3740-4d24-a9af-433dd4e6e491.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/73717c21-55a6-4913-bf74-5521b01f1095.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/76fb551d-aa10-4c07-adf0-800b329d2028.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/c68f4db0-b763-4687-a9e6-212e6321e4fc.png",
        "https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/ca6c7af9-c39f-4b16-bb5a-571f768843d8.png",
      ],
      tag: 'makar sankranti',
    },

    

    {
      id: 'republic',
      name: 'Republic Day',
      subtitle: 'Celebrate Freedom',
      count: '39+',
      bgColor: 'bg-gradient-to-br from-orange-500 to-orange-700',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/02b80fe0-e615-487d-8490-9d534cc1ac77.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/d3986429-ea07-4937-b85e-19402ae882cb.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/8d91212f-c874-42d1-b739-7ed407ee3606.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/dce736e4-3e5e-454e-8176-865617813370.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/024d0e6c-f9d7-4b36-9780-a1cb09656e23.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/97dd12a5-2127-469a-9940-52d6b180490a.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/db770324-d5f3-4535-83cf-c82b16f05526.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/96ac52aa-224b-49e6-b48b-c81ed09af914.png'
      ],
      tag: 'republic day',
    },


    {
      id: 'ramadan',
      name: 'Ramadan Kareem',
      subtitle: 'Festival of Joy',
      count: '100+',
      bgColor: 'bg-gradient-to-br from-emerald-500 to-emerald-700',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/5a9c3e55-9224-5724-b31f-40ce34ba164b.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/d0b0cc62-9a1e-587b-a206-58934908a4dd.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/afd5222e-a59d-54a5-9378-44702dc437b4.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/ea2c83ce-c430-5ad8-9890-ca840882fe74.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/cd625031-4ea4-5e71-94c5-a755b2fc0979.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/f0e3bdf1-aec3-569a-bc2e-8bed05bf6d6b.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/c74c31e2-9ad2-5f95-b779-bb67a4a16e4d.png'
      ],
      tag: 'ramadan kareem',
    },
    
    {
      id: 'holi',
      name: 'Holi',
      subtitle: 'Festival of Colors',
      count: '45+',
      bgColor: 'bg-gradient-to-br from-pink-500 to-pink-700',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/99fb4294-880b-5880-9454-e1b7e9952a8c.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/5497d87c-0b8c-5e5d-957c-a0c3f561110d.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/d7773bbb-2fe0-5f9f-b96c-a45f6c0596d0.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/a3b51eb7-e14c-5b71-8b3a-ff0421194511.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/1491ea67-c069-56e5-aa43-0a003f1fbcb2.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/1cdaebd7-8b93-563a-a5d1-b938c85a0524.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/25da7ee6-2ff2-5385-b9e1-7576fb84c1cc.png'
      ],
      tag: 'holi',
    },
    
    
    {
      id: 'raksha-bandhan',
      name: 'Raksha Bandhan',
      subtitle: 'Bond of Protection',
      count: '31+',
      bgColor: 'bg-gradient-to-br from-rose-500 to-black',
      images: [
        
         'https://dalovinium-templates-bucket.s3.amazonaws.com/dc16084f-2019-5d4d-bc63-234b39367ab4.png',
         'https://dalovinium-templates-bucket.s3.amazonaws.com/7e368a58-c2d9-5f0f-9095-1e10b8f10ce3.png',
         'https://dalovinium-templates-bucket.s3.amazonaws.com/e474f5a8-052b-5fe7-b258-ff082f638593.png',
         'https://dalovinium-templates-bucket.s3.amazonaws.com/3a34ecee-fe56-5582-82b0-82aab0851fcc.png',
         'https://dalovinium-templates-bucket.s3.amazonaws.com/903a425f-f1a1-59b4-b711-2aa12d343675.png',
         'https://dalovinium-templates-bucket.s3.amazonaws.com/edff1a2a-7a82-5812-8fef-4bf67192c8c2.png',
         'https://dalovinium-templates-bucket.s3.amazonaws.com/39d65888-1276-55f1-aa15-c4d9e4d72cca.png',
         'https://dalovinium-templates-bucket.s3.amazonaws.com/8497efff-1a25-5ca5-b8df-99162706a2b9.png'
      ],
      tag: 'rakhi',
    },
    {
      id: 'dussehra',
      name: 'Durga Puja',
      subtitle: 'Victory of Good',
      count: '33+',
      bgColor: 'bg-gradient-to-br from-purple-500 to-purle-700',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/d6d12c32-bf14-5cb8-86b1-17f12aea93bc.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/e9c827e4-d9f6-53a1-bc00-19e6e8b9b0b5.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/28c76894-8baa-5f1b-bfc5-be916a308721.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/638a1dbd-ef3b-5cc2-8e34-24f59f4b1529.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/0afcbbc9-c878-5a82-b3d9-cedc66d80553.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/401de56e-a52e-564c-9e4e-7bf16d7a7064.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/171cba1f-0773-563a-a60d-460ff76c17c0.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/3a26f789-052e-5424-98a0-8cfa232d6770.png'
      ],
      tag: 'durga puja',
    },
    {
      id: 'diwali',
      name: 'Diwali',
      subtitle: 'Festival of Lights',
      count: '52+',
      bgColor: 'bg-gradient-to-br from-red-500 to-black',
      images: [
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/20c0aab3-9bc3-5a9d-b5f7-ad3851f3ffda.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/af549291-d801-52af-ac76-989d22550517.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/e9681738-bb06-5307-bbc8-a65f1fe3293f.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/891c8a3c-d57d-544f-93fb-d61182482ca3.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/8dd71c43-40ff-53ef-83db-1bc09e55c6af.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/c39744d0-3733-5792-b5a0-bbfda26f93af.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/2dc30fb8-1d5d-5461-8126-de5a8f31cd73.png',

      ],
      tag: 'diwali',
    },
    {
      id: 'womens-day',
      name: "Women's Day",
      subtitle: 'Celebrate Women',
      count: '35+',
      bgColor: 'bg-gradient-to-br from-pink-500 to-black',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/cdc0b7e7-752a-5dda-b5e0-d776769f2df6.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/7d7846cc-b6d4-56a0-8edd-f95977424034.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/56d23125-cc07-5bbf-a17e-cbca7528b734.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/491a5ebd-c9e8-557e-bded-0ca5ee39bbfb.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/f6d55742-c293-53af-8bd0-2284f1f7b517.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/f04acc3e-953f-558f-a06c-5d07e632aaf6.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/17353a3d-539e-52ba-b290-64e24e1bbf5d.png',
      ],
      tag: "women's day",
    },
    {
      id: 'chhath',
      name: 'Chhath Puja',
      subtitle: 'Sun Festival',
      count: '28+',
      bgColor: 'bg-gradient-to-br from-orange-400 to-yellow-400',
      images: [
       'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/cda635c1-dfa1-5878-9041-72846071942a.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/359e4982-cf5e-5bbd-a7a4-ae908628a1a3.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/6407b44b-c807-5337-b876-96b7540eb8a1.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/d7a88c28-8ac5-502c-b4fb-a864542dbf98.png',
         'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/800b6ac4-8e16-5a1f-b183-fea010989e3e.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/869a363a-7b48-5746-880d-f5e032915476.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/62b6ed2a-51c5-5b97-b7b0-45fb0405eab7.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fdee77d6-a492-5321-9227-1693fca921ba.png',
       
        
      ],
      tag: 'chatt puja',
    },
    {
      id: 'janmashtami',
      name: 'Janmashtami',
      subtitle: "Krishna's Birthday",
      count: '28+',
      bgColor: 'bg-gradient-to-br from-cyan-500 to-blue-700',
      images: [
        'https://dalovinium-templates-bucket.s3.amazonaws.com/6c35e480-a1f3-589c-b089-00a266c647b9.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
        'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/14ab2611-8dc0-52e0-a150-91863118654d.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/4642bac6-55c3-5e2a-9cff-66f165c4888c.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/535d8480-29f9-5d6a-87d4-50a4048bcf49.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/3e93ff92-dec8-5dce-a37c-e4f8eb906caa.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/4aea8712-40e1-5621-a9d0-d2ad6d0b5c25.png',
        'https://dalovinium-templates-bucket.s3.amazonaws.com/a055fc60-e1ed-5564-a383-73d3de0febd0.png'
      ],
      tag: 'janmashtami',
    },
  ];

  // Template rows data
  const festivalTemplateRows = categories.map(cat => ({
    festival: cat,
    templates: Array(8)
      .fill(null)
      .map((_, i) => ({
        id: `${cat.id}-${i}`,
        image: cat.images[i % 8],
        name: `${cat.name} Template ${i + 1}`,
      })),
  }));

  // Scroll functions for horizontal rows
  const scrollRow = (
    ref: React.RefObject<HTMLDivElement>,
    direction: 'left' | 'right'
  ) => {
    if (ref.current) {
      const scrollAmount = 400;
      ref.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  // Create refs and scroll position state for each row
  const rowRefs = useRef<{ [key: string]: React.RefObject<HTMLDivElement> }>(
    {}
  );
  const [rowScrollPositions, setRowScrollPositions] = useState<{
    [key: string]: number;
  }>({});

  categories.forEach(cat => {
    if (!rowRefs.current[cat.id]) {
      rowRefs.current[cat.id] = React.createRef<HTMLDivElement>();
    }
  });

  // Track scroll positions for each row
  React.useEffect(() => {
    const handleRowScroll = (catId: string) => () => {
      const ref = rowRefs.current[catId];
      if (ref?.current) {
        setRowScrollPositions(prev => ({
          ...prev,
          [catId]: ref.current!.scrollLeft,
        }));
      }
    };

    categories.forEach(cat => {
      const ref = rowRefs.current[cat.id];
      if (ref?.current) {
        const handler = handleRowScroll(cat.id);
        ref.current.addEventListener('scroll', handler);
      }
    });

    return () => {
      categories.forEach(cat => {
        const ref = rowRefs.current[cat.id];
        if (ref?.current) {
          ref.current.removeEventListener('scroll', handleRowScroll(cat.id));
        }
      });
    };
  }, []);

  return (
    <Layout showBreadcrumbs={false} noPadding>
      <div className='min-h-screen bg-background'>
        {/* Main Content */}
        <div className='mx-auto max-w-7xl space-y-8 px-3 py-6 pb-20 md:space-y-12 md:px-6 md:py-8 md:pb-20 lg:pb-4'>
          {/* Section 1: Hero Banner - Apple TV+ Style with Image Grid */}
          <div className='relative overflow-hidden rounded-2xl'>
            {/* Two-color gradient background - Teal to Black */}
            <div className='absolute inset-0 bg-gradient-to-r from-black via-teal-950 to-black'></div>

            {/* Right side - Image Grid (no tilt) - 2x2 on mobile, 4x2 on desktop */}
            <div className='absolute bottom-0 right-0 top-0 w-2/3 overflow-hidden opacity-40 md:w-1/2'>
              <div className='grid h-full grid-cols-2 gap-1 p-2 md:grid-cols-4 md:gap-2 md:p-4'>
                {[
                  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/25a539f6-a2be-4eeb-b53c-4c46d8d50c93.jpeg',
                  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/ba8cfd62-ffec-4c17-80a8-099d48c3c11c.jpeg',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/12df17b9-8b81-5e17-a9f0-9f5c83f8fab0.png',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/760655d8-b683-5012-89ba-3492ef94789c.png',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/38b3a3f6-6ee2-5f51-9a4b-29bcc38871ad.png',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/67ef77b9-a3c4-52e3-9b5f-3edbcac03382.png',
                  'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                  'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                ].map((img, idx) => (
                  <div
                    key={idx}
                    className={`relative overflow-hidden rounded-lg shadow-2xl ${idx >= 4 ? 'hidden md:block' : ''}`}
                  >
                    <img
                      src={img}
                      alt=''
                      className='h-full w-full object-cover'
                    />
                  </div>
                ))}
              </div>

              {/* Gradient fade on left edge */}
              <div className='absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black to-transparent md:w-32'></div>
            </div>

            {/* Content overlay */}
            <div className='relative overflow-hidden border border-teal-400/20 bg-gradient-to-r from-black/80 via-teal-950/60 to-transparent'>
              <div className='p-4 md:p-6'>
                {/* Text content */}
                <div className='z-10 max-w-md'>
                  <h2 className='mb-1.5 text-base font-bold leading-tight text-white sm:text-lg md:mb-2 md:text-3xl'>
                    Create festival posters <br className='md:hidden' />
                    <span className='bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent'>
                      in 3 easy steps
                    </span>
                  </h2>
                  <div className='mb-1.5 h-0.5 w-10 bg-gradient-to-r from-teal-400 to-cyan-400 md:mb-3 md:w-16'></div>
                  <p className='text-[10px] leading-relaxed text-teal-100/80 sm:text-xs md:text-sm'>
                    Transform your festival celebrations{' '}
                    <br className='md:hidden' /> with AI-powered poster
                    generation
                  </p>
                </div>
              </div>

              {/* Bottom accent line */}
              <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent'></div>
            </div>
          </div>

          {/* Section 2: Recent Festival Templates - With Arrows (Always visible on mobile) */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-bold text-foreground md:text-2xl'>
                What's new
              </h2>
            </div>
            <div className='group/scroll relative'>
              {/* Left Arrow - Hidden when at start */}
              {whatsNewScrollPos > 10 && (
                <button
                  onClick={() => {
                    if (whatsNewRef.current)
                      whatsNewRef.current.scrollBy({
                        left: -300,
                        behavior: 'smooth',
                      });
                  }}
                  className='absolute left-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
                >
                  <ChevronLeft className='h-4 w-4 text-foreground md:h-5 md:w-5' />
                </button>
              )}

              {/* Right Arrow - Always visible on mobile */}
              <button
                onClick={() => {
                  if (whatsNewRef.current)
                    whatsNewRef.current.scrollBy({
                      left: 300,
                      behavior: 'smooth',
                    });
                }}
                className='absolute right-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
              >
                <ChevronRight className='h-4 w-4 text-foreground md:h-5 md:w-5' />
              </button>

              <div
                ref={whatsNewRef}
                className='scrollbar-hide flex gap-3 overflow-x-auto pb-2 md:gap-4'
                style={{
                  transform: 'none',
                  perspective: 'none',
                  transformStyle: 'flat',
                }}
              >
                {recentFestivals.map(festival => {
                  const [isHovered, setIsHovered] = useState(false);

                  return (
                    <button
                      key={festival.id}
                      onClick={() => {
                        console.log('[HomePage] Navigating to templates with tag:', festival.tag);
                        navigate(
                          `/templates?tags=${encodeURIComponent(festival.tag)}`
                        );
                      }}
                      onMouseEnter={() => !isMobile && setIsHovered(true)}
                      onMouseLeave={() => !isMobile && setIsHovered(false)}
                      className='relative flex-shrink-0 overflow-hidden rounded-xl'
                      style={{
                        width: isMobile ? '200px' : '256px',
                        height: isMobile ? '120px' : '194px',
                        transform: 'none',
                        transformStyle: 'flat',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                    >
                      {/* Image container */}
                      <div
                        className='absolute inset-0 overflow-hidden'
                        style={{ transform: 'none' }}
                      >
                        <img
                          src={festival.image}
                          alt={festival.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transform:
                              !isMobile && isHovered
                                ? 'scale(1.1)'
                                : 'scale(1)',
                            transformOrigin: 'center center',
                            transition: isMobile
                              ? 'none'
                              : 'transform 500ms ease-out',
                          }}
                        />
                      </div>
                      {/* Gradient overlay - Always visible on mobile */}
                      <div
                        className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent'
                        style={{
                          opacity: isMobile ? 1 : isHovered ? 1 : 0,
                          transition: isMobile
                            ? 'none'
                            : 'opacity 300ms ease-out',
                        }}
                      />
                      {/* Text label - Always visible on mobile */}
                      <div
                        className='absolute bottom-2 left-2 z-10 text-sm font-semibold text-white md:bottom-3 md:left-3 md:text-base'
                        style={{
                          opacity: isMobile ? 1 : isHovered ? 1 : 0,
                          transition: isMobile
                            ? 'none'
                            : 'opacity 300ms ease-out',
                          transform: 'none',
                        }}
                      >
                        {festival.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section 3: Explore Categories - Stacked Images with horizontal layout on desktop */}
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <h2 className='text-xl font-bold text-foreground md:text-2xl'>
                Explore templates
              </h2>
            </div>
            <div className='grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4'>
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() =>
                    navigate(
                      `/templates?tags=${encodeURIComponent(category.tag)}`
                    )
                  }
                  className={`${isMobile ? '' : 'group'} relative overflow-hidden rounded-xl transition-all duration-300 md:rounded-2xl`}
                >
                  {/* Mobile: Vertical layout */}
                  <div
                    className={`${category.bgColor} flex h-48 flex-col p-3 md:hidden`}
                  >
                    <div className='text-left'>
                      <h3 className='mb-1 text-base font-bold text-white'>
                        {category.name}
                      </h3>
                    </div>

                    <div className='relative  my-2 h-24 w-full flex-shrink-0'>
                      {category.images.slice(0, 3).map((img, idx) => {
                        const mobileTransform = `rotate(${(idx - 1) * 15}deg) translateX(${(idx - 1) * 8}px)`;
                        return (
                          <div
                            key={idx}
                            className='absolute  h-24 w-16 overflow-hidden rounded-lg shadow-lg transition-all duration-500'
                            style={{
                              left: '50%',
                              bottom: '0',
                              transform: `translateX(-50%) ${mobileTransform}`,
                              zIndex: idx === 1 ? 3 : idx === 0 ? 2 : 1,
                              transformOrigin: 'bottom center',
                            }}
                          >
                            <img
                              src={img}
                              alt={`${category.name} ${idx + 1}`}
                              className='h-full w-full object-cover'
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className='text-left '>
                      <p className='mb-1 text-xs text-white/80'>
                        {category.subtitle}
                      </p>
                      <p className='text-xs font-semibold text-white/90'>
                        {category.count} templates
                      </p>
                    </div>
                  </div>

                  {/* Desktop: Horizontal layout with stacked images on right */}
                  <div
                    className={`${category.bgColor} relative hidden h-40 items-center overflow-hidden p-4 md:flex`}
                  >
                    {/* Left side - Text content with more space */}
                    <div className='z-10 flex-1 pr-6 text-left'>
                      <h3 className='mb-1 text-lg font-bold text-white'>
                        {category.name}
                      </h3>
                      <p className='mb-1 text-sm text-white/90'>
                        {category.subtitle}
                      </p>
                      <p className='text-sm font-semibold text-white'>
                        {category.count} templates
                      </p>
                    </div>

                    {/* Right side - Stacked images positioned at right edge */}
                    <div className='absolute right-5 top-1/2 h-36 w-28 -translate-y-1/2'>
                      {category.images.slice(0, 3).map((img, idx) => {
                        return (
                          <div
                            key={idx}
                            className='absolute h-32 w-24 overflow-hidden rounded-lg shadow-2xl transition-all duration-500'
                            style={{
                              right: '0',
                              top: '50%',
                              transform: `translateY(-50%) rotate(${(idx - 1) * 12}deg)`,
                              zIndex: idx === 1 ? 3 : idx === 0 ? 2 : 1,
                              transformOrigin: 'center center',
                            }}
                          >
                            <img
                              src={img}
                              alt={`${category.name} ${idx + 1}`}
                              className='h-full w-full object-cover'
                            />
                          </div>
                        );
                      })}
                      {/* Desktop hover effect */}
                      <style>{`
                        .group:hover .absolute:nth-child(1) {
                          transform: translateY(-50%) rotate(-20deg) translateX(-16px) !important;
                        }
                        .group:hover .absolute:nth-child(2) {
                          transform: translateY(-50%) rotate(0deg) !important;
                        }
                        .group:hover .absolute:nth-child(3) {
                          transform: translateY(-50%) rotate(20deg) translateX(16px) !important;
                        }
                      `}</style>
                    </div>
                  </div>
                </button>
              ))}

              {/* Explore All Card - Large with Button at Bottom Right */}
              <button
                onClick={() => navigate('/templates')}
                className={`${isMobile ? '' : 'group'} relative overflow-hidden rounded-xl md:rounded-2xl`}
              >
                {/* Two-color gradient background - Teal to Black */}
                <div className='absolute inset-0 bg-gradient-to-r from-black via-teal-950 to-black'></div>

                {/* Large Image Grid Background */}
                <div className='absolute inset-0 overflow-hidden opacity-40'>
                  <div className='grid h-full grid-cols-2 gap-1 p-1 md:grid-cols-3 md:gap-2 md:p-2'>
                    {[
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/fa2339a5-c58f-5ff2-bf3c-d007b59de14f.png',
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/f4a8485f-35cd-50ff-8057-98c62375a916.png',
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/3dff79f8-d906-5fc4-8223-c0afdfb3efe9.png',
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/43cdf4f6-60dd-5172-926c-fc4a1f3b4563.png',
                      'https://dalovinium-templates-bucket.s3.amazonaws.com/48969fe6-f545-50be-b88c-79b8075b599e.png',
                      'https://dalovinium-templates-bucket.s3.us-east-2.amazonaws.com/fe153a5c-af7b-5df3-af52-553e0045fda7.png',
                    ].map((img, idx) => (
                      <div
                        key={idx}
                        className='relative overflow-hidden rounded'
                      >
                        <img
                          src={img}
                          alt=''
                          className='h-full w-full object-cover'
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Content */}
                <div className='relative flex h-48 items-center justify-center border border-teal-400/20 bg-gradient-to-r from-black/70 via-teal-950/50 to-black/70 md:h-40'>
                  {/* Center content */}
                  <div className='text-center'>
                    <h3 className='mb-1 text-lg font-bold text-white md:mb-2 md:text-2xl'>
                      Explore All
                    </h3>
                    <p className='mb-1 text-xs font-medium text-teal-300 md:text-sm'>
                      500+ Templates
                    </p>
                    <p className='text-xs text-teal-100/70'>
                      View all festivals
                    </p>
                  </div>

                  {/* Small circular button at bottom right - Black with white icon */}
                  <div className='absolute bottom-3 right-3 md:bottom-4 md:right-4'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black shadow-lg transition-all group-hover:border-white/40 md:h-10 md:w-10'>
                      <ArrowRight
                        className='h-4 w-4 text-white md:h-5 md:w-5'
                        strokeWidth={2.5}
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom accent line */}
                <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent'></div>
              </button>
            </div>
          </div>

          {/* Section 4: Festival Template Rows with Navigation */}
          {festivalTemplateRows.map(row => (
            <div key={row.festival.id} className='space-y-4'>
              <h3 className='text-lg font-bold text-foreground md:text-xl'>
                {row.festival.name}
              </h3>
              <div className='group/scroll relative'>
                {/* Left Arrow - Hidden when at start */}
                {(rowScrollPositions[row.festival.id] || 0) > 10 && (
                  <button
                    onClick={() =>
                      scrollRow(rowRefs.current[row.festival.id], 'left')
                    }
                    className='absolute left-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
                  >
                    <ChevronLeft className='h-4 w-4 text-foreground md:h-5 md:w-5' />
                  </button>
                )}

                {/* Right Arrow - Always visible on mobile */}
                <button
                  onClick={() =>
                    scrollRow(rowRefs.current[row.festival.id], 'right')
                  }
                  className='absolute right-0 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg transition-opacity hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 md:h-10 md:w-10 md:opacity-0 md:group-hover/scroll:opacity-100'
                >
                  <ChevronRight className='h-4 w-4 text-foreground md:h-5 md:w-5' />
                </button>

                <div
                  ref={rowRefs.current[row.festival.id]}
                  className='scrollbar-hide flex gap-3 overflow-x-auto pb-2 md:gap-4'
                >
                  {/* First card - Colored category card with vertical layout (always animated on mobile) */}
                  <button
                    onClick={() =>
                      navigate(
                        `/templates?tags=${encodeURIComponent(row.festival.tag)}`
                      )
                    }
                    className={`w-36 flex-shrink-0 overflow-hidden rounded-xl md:w-48 md:rounded-2xl ${isMobile ? '' : 'group'} relative transition-all duration-300`}
                  >
                    <div
                      className={`${row.festival.bgColor} flex h-56 flex-col justify-between p-3 md:h-64 md:p-4`}
                    >
                      {/* Top - Festival name */}
                      <div className='text-left'>
                        <h4 className='text-base font-bold text-white md:text-xl'>
                          {row.festival.name}
                        </h4>
                      </div>

                      {/* Middle - Stacked Images (always spread on mobile) */}
                      <div className='flex flex-1 items-center justify-center'>
                        <div className='relative h-24 w-24 md:h-32 md:w-32'>
                          {row.festival.images.slice(0, 3).map((img, idx) => {
                            const zIndex = idx === 1 ? 3 : idx === 0 ? 2 : 1;
                            const mobileRotation = (idx - 1) * 15;
                            const mobileOffset = (idx - 1) * 24;

                            return (
                              <div
                                key={idx}
                                className={`absolute h-24 w-16 overflow-hidden rounded-lg shadow-2xl transition-all duration-500 md:h-32 md:w-28 card-${idx}`}
                                style={{
                                  left: isMobile ? '50%' : undefined,
                                  right: isMobile ? undefined : '12%',
                                  top: '50%',
                                  transform: isMobile
                                    ? `translate(calc(-50% + ${mobileOffset}px), -50%) rotate(${mobileRotation}deg)`
                                    : `translateY(-50%) rotate(${(idx - 1) * 12}deg)`,
                                  zIndex: zIndex,
                                  transformOrigin: 'center center',
                                }}
                              >
                                <img
                                  src={img}
                                  alt={`${row.festival.name} ${idx + 1}`}
                                  className='h-full w-full object-cover'
                                />
                              </div>
                            );
                          })}
                          {/* Desktop hover effect only - Flower animation */}
                          <style>{`
                            @media (min-width: 768px) {
                              .group:hover .card-0 {
                                transform: translateY(-50%) rotate(-20deg) translateX(-16px) !important;
                              }
                              .group:hover .card-1 {
                                transform: translateY(-50%) rotate(0deg) !important;
                              }
                              .group:hover .card-2 {
                                transform: translateY(-50%) rotate(20deg) translateX(16px) !important;
                              }
                            }
                          `}</style>
                        </div>
                      </div>

                      {/* Bottom - Description and count */}
                      <div className='text-left'>
                        <p className='mb-1 text-xs text-white/90 md:text-sm'>
                          {row.festival.subtitle}
                        </p>
                        <p className='text-xs font-semibold text-white/90 md:text-sm'>
                          {row.festival.count} templates
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Template cards - 2 visible at once on mobile */}
                  {row.templates.map(template => (
                    <button
                      key={template.id}
                      onClick={() =>
                        navigate(
                          `/templates?tags=${encodeURIComponent(row.festival.tag)}`
                        )
                      }
                      className={`h-56 w-36 flex-shrink-0 overflow-hidden rounded-xl md:h-64 md:w-48 ${isMobile ? '' : 'group'} relative transition-all duration-300`}
                    >
                      <img
                        src={template.image}
                        alt={template.name}
                        className={`h-full w-full object-cover ${isMobile ? '' : 'transition-transform duration-500 group-hover:scale-110'}`}
                      />
                      {/* <div className={`absolute inset-0 bg-gradient-to-t from-black/60 to-transparent ${isMobile ? 'opacity-0' : 'opacity-0 group-hover:opacity-100 transition-opacity'}`} /> */}
                    </button>
                  ))}

                  {/* Last card - Explore All style */}
                  <button
                    onClick={() =>
                      navigate(
                        `/templates?tags=${encodeURIComponent(row.festival.tag)}`
                      )
                    }
                    className={`w-36 flex-shrink-0 overflow-hidden rounded-xl md:w-48 ${isMobile ? '' : 'group'} relative`}
                  >
                    {/* Two-color gradient background */}
                    <div className='absolute inset-0 bg-gradient-to-r from-black via-teal-950 to-black'></div>

                    {/* Mini Image Grid Background */}
                    <div className='absolute inset-0 overflow-hidden opacity-40'>
                      <div className='grid h-full grid-cols-2 gap-1 p-1'>
                        {row.festival.images.slice(0, 4).map((img, idx) => (
                          <div
                            key={idx}
                            className='relative overflow-hidden rounded'
                          >
                            <img
                              src={img}
                              alt=''
                              className='h-full w-full object-cover'
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Content */}
                    <div className='relative flex h-56 items-center justify-center border border-teal-400/20 bg-gradient-to-r from-black/70 via-teal-950/50 to-black/70 md:h-64'>
                      {/* Center content */}
                      <div className='px-2 text-center'>
                        <h4 className='mb-1 text-base font-bold text-white md:mb-2 md:text-lg'>
                          Explore All
                        </h4>
                        <p className='mb-1 text-xs text-teal-300 md:text-sm'>
                          {row.festival.name}
                        </p>
                        <p className='text-xs text-teal-100/70'>
                          View all templates
                        </p>
                      </div>

                      {/* Small circular button at bottom right */}
                      <div className='absolute bottom-2 right-2 md:bottom-3 md:right-3'>
                        <div className='flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black shadow-lg transition-all group-hover:border-white/40 md:h-8 md:w-8'>
                          <ArrowRight
                            className='h-3.5 w-3.5 text-white md:h-4 md:w-4'
                            strokeWidth={2.5}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom accent line */}
                    <div className='absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-teal-400/50 to-transparent'></div>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};
