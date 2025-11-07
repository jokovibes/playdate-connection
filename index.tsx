import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

// --- TYPE DEFINITIONS ---
type Tab = 'home' | 'profile' | 'district' | 'schedule' | 'recommendations' | 'knowledge' | 'ideas' | 'evaluation' | 'konsultasi';
type UserRole = 'parent' | 'teacher';

interface ParentProfileData {
    role: 'parent';
    childName: string;
    childAge: number;
    childAvatar: string;
    location: string;
    playPreference: string;
}

interface TeacherProfileData {
    role: 'teacher';
    id: number;
    name: string;
    photoUrl: string;
    background: string;
    experience: string;
}

type UserProfile = ParentProfileData | TeacherProfileData;

type ChatMessage = {
    sender: 'user' | 'teacher';
    text: string;
    timestamp: number;
};

type ChatSessions = {
    [teacherId: number]: ChatMessage[];
};


// --- MOCK DATA ---
const avatars = [
    'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Mimi&backgroundColor=b6e3f4',
    'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Coco&backgroundColor=ffdfbf',
    'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Leo&backgroundColor=c0aede',
    'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Max&backgroundColor=d1d4f9',
    'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Zoe&backgroundColor=ffd5dc',
    'https://api.dicebear.com/7.x/adventurer-neutral/svg?seed=Finn&backgroundColor=fcf6bd'
];

// Default user profile is a parent
const initialUserProfile: UserProfile = {
    role: 'parent',
    childName: 'Leo',
    childAge: 6,
    childAvatar: avatars[2],
    location: 'Cinere',
    playPreference: 'Permainan sensory dan outdoor'
};

const initialTeacherProfiles: TeacherProfileData[] = [
    {
        id: 1,
        role: 'teacher',
        name: 'Ibu Sarah, M.Psi.',
        photoUrl: 'https://i.pravatar.cc/150?u=sarah',
        background: 'S2 Psikologi Perkembangan Anak, Universitas Indonesia',
        experience: '10 tahun di dunia pendidikan anak usia dini & inklusi',
    },
    {
        id: 2,
        role: 'teacher',
        name: 'Bapak Budi, S.Pd.',
        photoUrl: 'https://i.pravatar.cc/150?u=budi',
        background: 'S1 Pendidikan Guru Sekolah Dasar, Universitas Negeri Jakarta',
        experience: '8 tahun sebagai guru kelas dan spesialis motorik',
    },
    {
        id: 3,
        role: 'teacher',
        name: 'Ibu Rina, S.Psi.',
        photoUrl: 'https://i.pravatar.cc/150?u=rina',
        background: 'S1 Psikologi, Universitas Gadjah Mada',
        experience: '6 tahun sebagai terapis perilaku dan konselor keluarga',
    }
];

// --- MAIN APP COMPONENT ---
const App = () => {
    const [activeTab, setActiveTab] = useState<Tab>('home');
    const [userProfile, setUserProfile] = useState<UserProfile>(initialUserProfile);
    const [teachers, setTeachers] = useState<TeacherProfileData[]>(initialTeacherProfiles);
    const [activeChatTeacher, setActiveChatTeacher] = useState<TeacherProfileData | null>(null);
    const [chatSessions, setChatSessions] = useState<ChatSessions>({});

    const handleSaveProfile = (newProfile: UserProfile) => {
        setUserProfile(newProfile);

        if (newProfile.role === 'teacher') {
            setTeachers(prevTeachers => {
                const existingTeacherIndex = prevTeachers.findIndex(t => t.id === newProfile.id);
                if (existingTeacherIndex > -1) {
                    // Update existing teacher
                    const updatedTeachers = [...prevTeachers];
                    updatedTeachers[existingTeacherIndex] = newProfile;
                    return updatedTeachers;
                } else {
                    // Add new teacher
                    return [...prevTeachers, newProfile];
                }
            });
        }
    };

    const handleStartChat = (teacher: TeacherProfileData) => {
        setActiveChatTeacher(teacher);
    };

    const handleEndChat = () => {
        setActiveChatTeacher(null);
    };

    const handleSendMessage = (teacherId: number, messageText: string) => {
        const newMessage: ChatMessage = {
            sender: 'user',
            text: messageText,
            timestamp: Date.now(),
        };

        const updatedSessions = { ...chatSessions };
        const currentMessages = updatedSessions[teacherId] || [];
        updatedSessions[teacherId] = [...currentMessages, newMessage];
        
        setChatSessions(updatedSessions);

        // Simulate a reply from the teacher
        setTimeout(() => {
            const teacherReply: ChatMessage = {
                sender: 'teacher',
                text: `Terima kasih atas pertanyaannya. Saya akan segera merespons.`,
                timestamp: Date.now() + 1000,
            };
             const currentMessagesAfterReply = updatedSessions[teacherId] || [];
             updatedSessions[teacherId] = [...currentMessagesAfterReply, teacherReply];
            setChatSessions({ ...updatedSessions });
        }, 1500);
    };


    const renderContent = () => {
        if (activeChatTeacher) {
            return (
                <ChatScreen
                    teacher={activeChatTeacher}
                    messages={chatSessions[activeChatTeacher.id] || []}
                    onSendMessage={handleSendMessage}
                    onEndChat={handleEndChat}
                />
            );
        }

        switch (activeTab) {
            case 'home': return <HomeScreen />;
            case 'profile': return <ProfileScreen userProfile={userProfile} onSave={handleSaveProfile} />;
            case 'district': return <DistrictScreen />;
            case 'schedule': return <ScheduleScreen />;
            case 'recommendations': return <RecommendationsScreen />;
            case 'knowledge': return <KnowledgeScreen />;
            case 'ideas': return <PlayIdeasScreen />;
            case 'evaluation': return <EvaluationScreen />;
            case 'konsultasi': return <ConsultationScreen teachers={teachers} onStartChat={handleStartChat} />;
            default: return <HomeScreen />;
        }
    };

    return (
        <div className={`app-container ${activeChatTeacher ? 'chat-active' : ''}`}>
            <header className="app-header">
                <h1>Playdate Connection</h1>
            </header>
            <main className="content-area">
                {renderContent()}
            </main>
            {!activeChatTeacher && <TabBar activeTab={activeTab} setActiveTab={setActiveTab} />}
        </div>
    );
};


// --- (Other Components: HomeScreen, DistrictScreen, etc. remain the same) ---
// --- MOCK DATA (pasted here for brevity, unchanged) ---
const regions = [
    'Jakarta Pusat', 'Jakarta Utara', 'Jakarta Selatan', 'Jakarta Barat', 'Jakarta Timur', 
    'Tangerang / BSD', 'Tangerang Kota', 'Bekasi', 'Depok', 'Bogor', 'Puncak / Cisarua', 'Jabodetabek'
];
const ageCategories = { 'tk': 'TK (1-5 thn)', 'sd': 'SD (6-9 thn)' };

const playdateEvents = [
    { id: 1, title: 'Main Pasir Kinetik di Taman', region: 'Depok', ageCategory: 'tk', description: 'Yuk, main sensory bareng di Taman Cinere Indah. Bawa mainan & snack ya!', hostWhatsapp: '6281234567890' },
    { id: 2, title: 'Eksperimen Sains Gunung Meletus', region: 'Depok', ageCategory: 'sd', description: 'Belajar sambil bermain membuat gunung meletus mini di Lapangan Balairung UI. Peralatan sudah disiapkan.', hostWhatsapp: '6281234567891' },
    { id: 3, title: 'Playdate & Piknik di Kebun Raya', region: 'Bogor', ageCategory: 'tk', description: 'Kita bertemu di dekat Taman Astrid, gelar tikar dan bermain bersama. Bawa bekal masing-masing.', hostWhatsapp: '6281234567892' },
    { id: 4, title: 'Lomba Lompat Tali & Petak Umpet', region: 'Jakarta Selatan', ageCategory: 'sd', description: 'Ayo main permainan tradisional di Taman Langsat. Yang menang dapat hadiah!', hostWhatsapp: '6281234567893' },
    { id: 5, title: 'Fun Day at The Park', region: 'Bekasi', ageCategory: 'tk', description: 'A simple get together for toddlers at Summarecon Bekasi Park.', hostWhatsapp: '6281234567894' },
];

type ScheduledPlaydate = {
    id: number;
    title: string;
    date: string; 
    location: string;
    quota: number;
    hostName: string;
    hostWhatsapp: string;
};

const initialScheduledPlaydates: ScheduledPlaydate[] = [
    { id: 101, title: 'Membuat Slime dan Playdough', date: '2024-11-25', location: 'Rumah Bunda Dinda, Cinere', quota: 5, hostName: 'Bunda Dinda', hostWhatsapp: '6281234567890' },
    { id: 102, title: 'Piknik Ceria & Main Gelembung', date: '2024-11-30', location: 'Taman Suropati, Menteng', quota: 8, hostName: 'Bunda Rina', hostWhatsapp: '6281234567891' },
    { id: 103, title: 'Kelas Memasak Kue Kering', date: '2024-12-05', location: 'Dapur Cilik, Kemang', quota: 6, hostName: 'Bunda Siska', hostWhatsapp: '6281234567892' },
    { id: 104, title: 'Fun Coding for Kids', date: '2025-01-15', location: 'Coding Bee Academy', quota: 10, hostName: 'Kak Bima', hostWhatsapp: '6281234567893' },
];

const recommendations = [
    { id: 1, name: 'KidZania Jakarta', location: 'Jakarta Pusat', price: 'Harga bervariasi', description: 'Edutainment city role-play di mana anak bisa mencoba berbagai profesi.', mapLink: 'https://www.google.com/maps/search/?api=1&query=KidZania+Jakarta' },
    { id: 2, name: 'Pacific Place Playground', location: 'Jakarta Pusat', price: 'Gratis (area umum)', description: 'Playground & family-friendly area di dalam mall, lokasi KidZania juga di sini.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Pacific+Place+Jakarta' },
    { id: 3, name: 'Plaza Senayan Play Areas', location: 'Jakarta Pusat', price: 'Gratis (area umum)', description: 'Beberapa mall memiliki playroom atau area bermain keluarga yang nyaman.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Plaza+Senayan+play+area' },
    { id: 4, name: 'Museum Nasional', location: 'Jakarta Pusat', price: 'Harga terjangkau', description: 'Area edukasi sejarah dan budaya, terkadang ada program khusus anak.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Museum+Nasional+Jakarta' },
    { id: 5, name: 'SeaWorld Ancol', location: 'Jakarta Utara', price: 'Harga bervariasi', description: 'Aquarium besar untuk edukasi kelautan, cocok untuk aktivitas sensory & science.', mapLink: 'https://www.google.com/maps/search/?api=1&query=SeaWorld+Ancol' },
    { id: 6, name: 'Ocean Dream Samudera', location: 'Jakarta Utara', price: 'Harga bervariasi', description: 'Atraksi binatang laut dan pertunjukan seru, cocok untuk family day.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Ocean+Dream+Samudera+Ancol' },
    { id: 7, name: 'Dunia Fantasi (Dufan)', location: 'Jakarta Utara', price: 'Harga bervariasi', description: 'Taman hiburan dengan berbagai wahana permainan, termasuk zona khusus anak.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Dunia+Fantasi+Dufan+Ancol' },
    { id: 8, name: 'Pondok Indah Mall Playground', location: 'Jakarta Selatan', price: 'Gratis & Berbayar', description: 'PIM memiliki beberapa area playground indoor yang tersebar di beberapa lokasi.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Pondok+Indah+Mall+playground' },
    { id: 9, name: 'Kidzoona', location: 'Jakarta Selatan', price: 'Harga bervariasi', description: 'Indoor playground populer dengan banyak cabang di berbagai mall di Jakarta Selatan.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Kidzoona+Jakarta' },
    { id: 10, name: 'Playroom Kemang', location: 'Jakarta Selatan', price: 'Harga bervariasi', description: 'Area Kemang memiliki berbagai playroom & kelas kreatif untuk anak.', mapLink: 'https://www.google.com/maps/search/?api=1&query=playroom+Kemang+Jakarta' },
    { id: 11, name: 'Bounce Street Asia', location: 'Jakarta Selatan', price: 'Harga bervariasi', description: 'Trampoline park untuk aktivitas motorik kasar dan input sensori yang menyenangkan.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Bounce+Street+Asia+Jakarta' },
    { id: 12, name: 'Central Park / Tribeca Park', location: 'Jakarta Barat', price: 'Gratis', description: 'Area taman outdoor yang luas dengan playground di tengah-tengah mall.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Central+Park+playground+Jakarta' },
    { id: 13, name: 'Taman Mini Indonesia Indah (TMII)', location: 'Jakarta Timur', price: 'Harga bervariasi', description: 'Taman wisata dengan banyak wahana, museum anak, dan taman yang luas untuk eksplorasi.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Taman+Mini+Indonesia+Indah' },
    { id: 14, name: 'Funtasia by Minitopia (BSD)', location: 'Tangerang / BSD', price: 'Harga bervariasi', description: 'Playground modern digabung dengan museum anak, spot populer di Eastvara BSD.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Funtasia+BSD' },
    { id: 15, name: 'The Breeze BSD', location: 'Tangerang / BSD', price: 'Gratis (area umum)', description: 'Area outdoor untuk keluarga dengan danau, taman, dan beberapa play area.', mapLink: 'https://www.google.com/maps/search/?api=1&query=The+Breeze+BSD+play+area' },
    { id: 16, name: 'AEON Mall BSD', location: 'Tangerang / BSD', price: 'Gratis & Berbayar', description: 'Memiliki beberapa area bermain keluarga dan event anak-anak.', mapLink: 'https://www.google.com/maps/search/?api=1&query=AEON+Mall+BSD+kids+play' },
    { id: 17, name: 'Playtopia', location: 'Tangerang / BSD', price: 'Harga bervariasi', description: 'Indoor playground besar dengan banyak cabang di area Tangerang/BSD.', mapLink: 'https://www.google.com/maps/search/?api=1&query=indoor+playground+BSD' },
    { id: 18, name: 'Scientia Square Park', location: 'Tangerang Kota', price: 'Harga terjangkau', description: 'Taman outdoor luas dengan playground, skate park, dan interaksi hewan.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Scientia+Square+Park' },
    { id: 19, name: 'Summarecon Mall Serpong', location: 'Tangerang Kota', price: 'Gratis & Berbayar', description: 'Mall dengan playground dan area outdoor yang family-friendly.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Summarecon+Mall+Serpong+play' },
    { id: 20, name: 'Summarecon Bekasi', location: 'Bekasi', price: 'Gratis (area taman)', description: 'Area Downtown Walk dan taman yang luas sering menjadi tempat aktivitas keluarga.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Summarecon+Bekasi+playground' },
    { id: 21, name: 'Depok Fantasia', location: 'Depok', price: 'Harga bervariasi', description: 'Taman edukasi lokal dan playground, cari spot komunitas family-friendly.', mapLink: 'https://www.google.com/maps/search/?api=1&query=playground+Depok' },
    { id: 22, name: 'Setu Babakan', location: 'Depok', price: 'Gratis', description: 'Area wisata budaya Betawi dengan danau dan area terbuka untuk aktivitas anak.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Setu+Babakan' },
    { id: 23, name: 'Kuntum Farmfield', location: 'Bogor', price: 'Harga terjangkau', description: 'Mini farm edukatif di mana anak bisa memberi makan hewan dan bermain di alam.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Kuntum+Farmfield' },
    { id: 24, name: 'Kebun Raya Bogor', location: 'Bogor', price: 'Harga terjangkau', description: 'Taman super luas untuk edukasi alam, cocok untuk piknik dan sensory nature walk.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Kebun+Raya+Bogor' },
    { id: 25, name: 'The Jungle Water Adventure', location: 'Bogor', price: 'Harga bervariasi', description: 'Waterpark populer untuk keluarga dengan berbagai jenis kolam dan seluncuran.', mapLink: 'https://www.google.com/maps/search/?api=1&query=The+Jungle+Water+Adventure+Bogor' },
    { id: 26, name: 'Taman Wisata Matahari', location: 'Bogor', price: 'Harga bervariasi', description: 'Area rekreasi dengan playground, petting zoo, dan wahana permainan mini.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Taman+Wisata+Matahari+Bogor' },
    { id: 27, name: 'Taman Safari Indonesia', location: 'Puncak / Cisarua', price: 'Harga bervariasi', description: 'Safari drive-through untuk melihat hewan dari dekat dan area bermain anak yang luas.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Taman+Safari+Cisarua' },
    { id: 28, name: 'Little Venice Kota Bunga', location: 'Puncak / Cisarua', price: 'Harga bervariasi', description: 'Spot foto unik dengan tema Venesia, bisa naik perahu kecil.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Little+Venice+Kota+Bunga' },
    { id: 29, name: 'Jungleland Adventure (Sentul)', location: 'Bogor', price: 'Harga bervariasi', description: 'Theme park dengan wahana anak dan playground yang sangat luas.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Jungleland+Sentul' },
    { id: 30, name: 'Taman Suropati', location: 'Jakarta Pusat', price: 'Gratis', description: 'Taman kota yang rindang dengan playground kecil, nyaman untuk bermain sore hari.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Taman+Suropati' },
    { id: 31, name: 'Taman Menteng', location: 'Jakarta Pusat', price: 'Gratis', description: 'Taman keluarga dengan area bermain anak yang cukup lengkap.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Taman+Menteng' },
    { id: 32, name: 'Hutan Kota GBK', location: 'Jakarta Pusat', price: 'Gratis', description: 'Area hijau luas di tengah kota, cocok untuk piknik dan aktivitas motorik kasar.', mapLink: 'https://www.google.com/maps/search/?api=1&query=Hutan+Kota+GBK' },
    { id: 33, name: 'Playparq / Playroom Cafe', location: 'Jabodetabek', price: 'Harga bervariasi', description: 'Brand indoor playground yang memiliki beragam cabang di mall-mall besar.', mapLink: 'https://www.google.com/maps/search/?api=1&query=playparq+Jakarta' },
    { id: 34, name: 'Kids Cafe (Kemang, PIK, BSD)', location: 'Jabodetabek', price: 'Harga bervariasi', description: 'Kafe yang digabung dengan area bermain, nyaman untuk orang tua dan anak.', mapLink: 'https://www.google.com/maps/search/?api=1&query=kids+cafe+Jakarta' },
    { id: 35, name: 'Urban Farm & Petting Zoo', location: 'Jabodetabek', price: 'Harga bervariasi', description: 'Banyak spot lokal baru untuk edukasi alam, urban farming, dan interaksi hewan.', mapLink: 'https://www.google.com/maps/search/?api=1&query=urban+farm+Jakarta' }
];

const knowledgeArticles = [
    {
        id: 'landasan',
        title: 'Landasan Konseptual: Apa Itu Playdate?',
        content: (
            <>
                <h4>Definisi Playdate</h4>
                <p>Playdate adalah pertemuan yang direncanakan secara sengaja, di mana dua atau lebih anak berkumpul untuk bermain bersama dalam suasana yang menyenangkan, santai, dan penuh interaksi positif. Kegiatan ini bisa dilakukan di rumah, di sekolah, atau di ruang publik yang ramah anak, dengan pengawasan orang tua atau guru sebagai fasilitator.</p>
                <p>Tujuan utama playdate bukan hanya untuk hiburan, tetapi juga sebagai wadah pembelajaran sosial, emosional, dan komunikasi. Melalui kegiatan bermain bersama, anak belajar berbagi, menunggu giliran, menegosiasikan aturan permainan, serta memahami dan mengekspresikan perasaannya dengan cara yang lebih sehat dan adaptif.</p>
                <p>Menurut Burns & Brunner (2021), playdate bukan sekadar aktivitas bermain, melainkan strategi stimulasi perkembangan yang efektif untuk meningkatkan kemampuan sosial, emosional, dan kognitif anak. Dalam suasana yang natural dan tidak menekan, anak-anak belajar keterampilan yang sulit diperoleh di ruang kelas formal, seperti kerja sama, empati, dan problem solving.</p>
                <p>Pendapat tersebut sejalan dengan pandangan Lev Vygotsky (1978), seorang ahli perkembangan kognitif yang menekankan pentingnya interaksi sosial sebagai dasar pembelajaran dan perkembangan bahasa anak. Menurutnya, bermain bersama teman sebaya memungkinkan anak berlatih kemampuan berkomunikasi, mengatur diri, serta membangun <em>zone of proximal development</em> — yaitu ruang antara kemampuan aktual dan potensi yang dapat dicapai melalui interaksi sosial.</p>
                <p>Sementara itu, Jean Piaget (1962) menjelaskan bahwa bermain merupakan tahapan penting dalam perkembangan kognitif anak. Melalui bermain, anak belajar menyesuaikan diri dengan lingkungan, memahami aturan sosial, serta bertransisi dari bermain soliter (sendiri) menuju bermain kooperatif (bersama). Pada tahap inilah playdate menjadi media ideal bagi anak untuk mengembangkan kemampuan berpikir logis, memahami sebab-akibat, dan berempati terhadap teman.</p>
                <p>Dengan demikian, playdate dapat dipahami sebagai:</p>
                <blockquote>“Sebuah kegiatan bermain terencana yang berfungsi sebagai wadah tumbuh bersama — tempat anak belajar berinteraksi, berempati, berkomunikasi, serta mengatur diri dalam suasana bermain yang hangat dan penuh dukungan.”</blockquote>
            </>
        )
    },
    {
        id: 'tujuan',
        title: 'Tujuan Playdate',
        content: (
            <>
                <p>Program Playdate Inklusif dirancang sebagai wadah pembelajaran sosial yang menyenangkan, yang tidak hanya berfokus pada interaksi anak-anak, tetapi juga menumbuhkan keterlibatan orang tua dan guru dalam membangun lingkungan yang penuh empati, saling menghargai, dan suportif.</p>
                <p>Secara umum, tujuan program ini meliputi:</p>
                <ol className="knowledge-list">
                    <li><strong>Menstimulasi perkembangan sosial, emosi, komunikasi, motorik, dan kognitif anak</strong> melalui kegiatan bermain yang terarah namun tetap menyenangkan.</li>
                    <li><strong>Meningkatkan interaksi positif</strong> antara anak dengan hambatan perkembangan dan anak reguler dalam lingkungan yang aman dan inklusif.</li>
                    <li><strong>Melatih kemampuan anak dalam memahami dan mengelola emosi</strong> melalui pengalaman sosial yang nyata.</li>
                    <li><strong>Memberikan kesempatan bagi orang tua untuk belajar memahami, mendampingi, dan berinteraksi dengan anak</strong> dalam konteks sosial yang lebih luas.</li>
                    <li><strong>Membangun komunitas kolaboratif antara guru, orang tua, dan sekolah</strong> sebagai ekosistem yang saling mendukung perkembangan anak secara holistik.</li>
                </ol>
            </>
        )
    },
    {
        id: 'prinsip',
        title: 'Prinsip Dasar Playdate',
        content: (
            <>
                <p>Agar kegiatan Playdate berjalan efektif dan bermakna, pelaksanaannya perlu berpijak pada prinsip-prinsip dasar yang menekankan penghargaan terhadap keunikan anak, suasana yang aman dan suportif, serta kolaborasi antara keluarga dan sekolah. Berikut lima prinsip utama yang menjadi landasan program ini:</p>
                <ol className="knowledge-list">
                    <li><strong>Setiap anak adalah individu yang unik.</strong> Perbedaan ini tidak dianggap sebagai hambatan, melainkan sebagai kekayaan yang perlu diterima dan dihargai.</li>
                    <li><strong>Fokus pada proses, bukan hasil.</strong> Tujuan utama adalah pengalaman sosial dan emosional yang terjadi selama proses bermain, bukan produk akhir.</li>
                    <li><strong>Lingkungan harus aman, hangat, dan suportif.</strong> Anak hanya bisa berkembang ketika ia merasa aman dan diterima. Ciptakan suasana yang bebas dari tekanan dan penuh penerimaan.</li>
                    <li><strong>Kolaborasi antara keluarga dan sekolah sebagai kunci keberhasilan.</strong> Hubungan yang terbuka dan saling percaya akan menciptakan ekosistem yang selaras dalam mendukung perkembangan anak.</li>
                    <li><strong>Bermain sebagai jembatan empati dan kebersamaan.</strong> Ketika anak bermain bersama teman dengan kebutuhan yang berbeda, mereka belajar memahami, bersabar, membantu, dan menghargai teman.</li>
                </ol>
                <blockquote>“Inclusion begins when we see differences not as obstacles, but as gifts.”</blockquote>
            </>
        )
    },
    {
        id: 'karakteristik',
        title: 'Siapa saja anak yang membutuhkan playdate?',
        content: (
             <>
                <p><em>“Memahami anak dengan penuh empati adalah langkah pertama untuk membantu mereka tumbuh.”</em></p>
                
                <h4>🌈 Anak dengan Hambatan Sensori</h4>
                <h5>Pengertian</h5>
                <p>Hambatan sensori muncul ketika sistem sensorik anak (penglihatan, pendengaran, peraba, dll) tidak memproses informasi secara optimal. Anak bisa terlalu peka (hipersensitif) atau kurang peka (hiposensitif).</p>
                <h5>Ciri-ciri Khas</h5>
                <ul className="knowledge-list">
                    <li><b>Hipersensitif:</b> Menutup telinga saat bising, menolak sentuhan/pakaian tertentu, menghindari mainan bertekstur (pasir, cat), mudah panik di keramaian.</li>
                    <li><b>Hiposensitif:</b> Terlihat tidak merasakan sakit, suka mencari sensasi ekstrem (melompat, berputar), sulit duduk diam, suka menggigit atau menekan benda.</li>
                    <li><b>Dampak:</b> Gangguan perhatian, kesulitan motorik, tantangan regulasi emosi, hambatan sosial.</li>
                </ul>
                <h5>Strategi Dukungan Playdate</h5>
                <ul className="knowledge-list">
                    <li>Gunakan ruang yang tidak terlalu ramai. Sediakan 'sensory corner' untuk menenangkan diri.</li>
                    <li>Kenalkan aktivitas bertekstur secara bertahap. Gunakan jadwal visual untuk memberi rasa aman.</li>
                </ul>

                <h4>💛 Anak dengan Hambatan Emosi</h4>
                <h5>Pengertian</h5>
                <p>Kesulitan dalam mengenali, mengekspresikan, atau mengatur emosi secara tepat, yang memengaruhi perilaku dan hubungan sosial.</p>
                 <h5>Ciri-ciri Khas</h5>
                <ul className="knowledge-list">
                    <li><b>Ekspresi Berlebihan:</b> Mudah marah atau menangis, reaksi tidak proporsional, sulit menenangkan diri, sering tantrum, impulsif.</li>
                    <li><b>Ekspresi Tertahan:</b> Menarik diri, diam berlebihan, takut membuat kesalahan, terlihat "dingin" atau pasif.</li>
                    <li><b>Dampak:</b> Hambatan menjalin hubungan, rendahnya rasa percaya diri, risiko stres berkelanjutan.</li>
                </ul>
                <h5>Strategi Dukungan Playdate</h5>
                <ul className="knowledge-list">
                    <li>Mulai dengan aktivitas yang tenang. Validasi emosi anak (“Kamu kesal ya?”).</li>
                    <li>Ajarkan nama-nama emosi dengan gambar. Terapkan rutinitas konsisten.</li>
                </ul>

                <h4>💬 Anak dengan Hambatan Komunikasi</h4>
                <h5>Pengertian</h5>
                <p>Mencakup kesulitan dalam pemahaman bahasa (reseptif) dan/atau kemampuan berbicara (ekspresif).</p>
                <h5>Ciri-ciri Khas</h5>
                <ul className="knowledge-list">
                    <li><b>Reseptif (Memahami):</b> Tidak merespons saat dipanggil, sulit memahami instruksi, sering menjawab tidak sesuai konteks.</li>
                    <li><b>Ekspresif (Berbicara):</b> Kosakata terbatas, mengulang kata (echolalia), bicara tidak jelas, menggunakan gestur untuk meminta.</li>
                    <li><b>Pragmatik (Sosial):</b> Tidak memahami humor/nada suara, mengabaikan sapaan, sulit memahami giliran bicara.</li>
                     <li><b>Dampak:</b> Terbatasnya kemampuan bersosialisasi, frustrasi karena tidak bisa mengungkapkan keinginan.</li>
                </ul>
                <h5>Strategi Dukungan Playdate</h5>
                <ul className="knowledge-list">
                    <li>Gunakan komunikasi multimodal (verbal, visual, gestur). Beri waktu tambahan untuk menjawab.</li>
                    <li>Gunakan kalimat sederhana dan konkret.</li>
                </ul>

                <h4>🤝 Anak dengan Hambatan Sosialisasi</h4>
                 <h5>Pengertian</h5>
                <p>Kesulitan dalam membangun, mempertahankan, dan menyesuaikan diri dalam hubungan sosial.</p>
                <h5>Ciri-ciri Khas</h5>
                 <ul className="knowledge-list">
                    <li>Lebih memilih bermain sendiri, tidak tahu cara memulai interaksi, sering menolak ajakan bermain.</li>
                    <li>Tidak memahami aturan sosial (bergiliran, berbagi), menghindari kontak mata, terlalu bergantung pada orang dewasa.</li>
                    <li><b>Dampak:</b> Kurang diterima dalam kelompok, meningkatnya rasa kesepian, risiko rendahnya keterampilan sosial.</li>
                </ul>
                <h5>Strategi Dukungan Playdate</h5>
                <ul className="knowledge-list">
                    <li>Bentuk kelompok kecil (2-3 anak). Gunakan permainan kooperatif (menyusun puzzle bersama).</li>
                    <li>Guru/orang tua menjadi model sosial, mencontohkan sapaan dan menunggu giliran.</li>
                </ul>
                 <h4>🌟 Catatan Penting</h4>
                <ul className="knowledge-list">
                    <li>Anak dengan hambatan tidak membutuhkan belas kasihan, tetapi pemahaman dan kesempatan.</li>
                    <li>Kunci keberhasilan adalah konsistensi dan lingkungan yang suportif.</li>
                    <li>Playdate inklusif adalah wadah aman bagi anak untuk belajar keterampilan sosial nyata.</li>
                </ul>
            </>
        )
    },
    {
        id: 'rancangan',
        title: 'Rancangan dan Pelaksanaan Program',
        content: (
            <>
                <h4>4.1 Struktur Kegiatan Playdate</h4>
                <p><strong>Tahapan, Durasi, Contoh Aktivitas, Tujuan:</strong></p>
                <ul className="knowledge-list">
                    <li><strong>1. Pembukaan (10 menit):</strong> Ice breaking, lagu sapaan, perkenalan. <em>Tujuan: Mencairkan suasana dan membangun rasa aman.</em></li>
                    <li><strong>2. Aktivitas Utama (60 menit):</strong> Sensory play (pasir, slime), Gross motor play (estafet), Art & Craft (kolase), Picnic sharing. <em>Tujuan: Stimulasi aspek sensori, motorik, komunikasi, dan sosial.</em></li>
                    <li><strong>3. Refleksi Anak (10 menit):</strong> Gambar ekspresi wajah, cerita singkat. <em>Tujuan: Melatih kesadaran emosi.</em></li>
                    <li><strong>4. Refleksi Orang Tua & Guru (10–15 menit):</strong> Sharing singkat, pengisian lembar observasi. <em>Tujuan: Evaluasi & dukungan lanjutan.</em></li>
                </ul>
                <h4>4.2 Evaluasi & Dokumentasi</h4>
                <ul className="knowledge-list">
                    <li>Observasi langsung: perilaku sosial, inisiatif komunikasi, regulasi emosi.</li>
                    <li>Checklist milestone individu.</li>
                    <li>Kuesioner orang tua.</li>
                    <li>Portofolio kegiatan: foto, video, catatan refleksi.</li>
                </ul>
            </>
        )
    },
    {
        id: 'implementasi',
        title: 'Implementasi & Standarisasi Sekolah',
        content: (
            <>
                <h4>5.1 Frekuensi</h4>
                <ul className="knowledge-list">
                    <li>Minimal 2 kali per semester per kelompok anak.</li>
                    <li>Dilakukan oleh GPK bersama guru kelas dan perwakilan orang tua.</li>
                </ul>
                <h4>5.2 Pembagian Wilayah Komunitas</h4>
                <ul className="knowledge-list">
                    <li>Dibentuk Community Playdate per daerah (misal: Depok, Cinere, Pamulang).</li>
                    <li>GPK menjadi fasilitator grup WhatsApp wilayah.</li>
                    <li>Agenda: koordinasi kegiatan, berbagi tips, dukungan sosial bagi orang tua.</li>
                </ul>
                <h4>5.3 Harapan Akhir</h4>
                <ul className="knowledge-list">
                    <li>Anak mampu berinteraksi sosial dengan percaya diri.</li>
                    <li>Orang tua memahami pentingnya bermain sebagai media belajar.</li>
                    <li>Sekolah memiliki standar program playdate inklusif berkelanjutan yang dapat direplikasi.</li>
                </ul>
            </>
        )
    },
     {
        id: 'milestone',
        title: 'Checklist Milestone Perkembangan (Detail)',
        content: (
            <>
                <p>Gunakan checklist ini sebagai panduan observasi selama playdate. Ini bukan tes, melainkan alat bantu untuk memahami perkembangan anak dalam lingkungan sosial yang natural.</p>
                
                <h4>Usia 1-2 Tahun</h4>
                <ul className="knowledge-list">
                    <li><strong>Sosial:</strong> Mulai menunjukkan minat pada anak lain, bermain berdampingan (parallel play), meniru tindakan orang dewasa atau teman sebaya.</li>
                    <li><strong>Emosi:</strong> Mengekspresikan berbagai emosi dasar, mencari kenyamanan dari orang tua, mulai menunjukkan kemandirian sederhana.</li>
                    <li><strong>Komunikasi:</strong> Menggunakan 1-2 kata, menunjuk benda, memahami perintah sederhana.</li>
                    <li><strong>Sensori:</strong> Suka menjelajahi benda dengan mulut dan tangan, menikmati permainan air, bereaksi terhadap suara dan musik, mulai toleran dengan tekstur makanan baru.</li>
                    <li><strong>Kognitif & Motorik:</strong> Menjelajahi lingkungan dengan berjalan, menumpuk 2-4 balok, mencoret-coret.</li>
                </ul>

                <h4>Usia 3-4 Tahun</h4>
                <ul className="knowledge-list">
                    <li><strong>Sosial:</strong> Mulai bermain bersama, belajar bergiliran dengan bimbingan, terlibat dalam permainan pura-pura (pretend play).</li>
                    <li><strong>Emosi:</strong> Mampu menyebutkan perasaan (senang, sedih), menunjukkan empati awal, bisa frustrasi saat tidak berhasil.</li>
                    <li><strong>Komunikasi:</strong> Berbicara dalam kalimat 3-5 kata, sering bertanya "mengapa?", menceritakan kejadian sederhana.</li>
                    <li><strong>Sensori:</strong> Dapat membedakan tekstur (kasar/halus), menikmati bermain dengan pasir atau playdough, lebih terkoordinasi dalam aktivitas seperti menuang air.</li>
                    <li><strong>Kognitif & Motorik:</strong> Mengelompokkan benda, menggambar lingkaran, menggunakan gunting, berlari dan memanjat.</li>
                </ul>

                <h4>Usia 5-6 Tahun</h4>
                <ul className="knowledge-list">
                    <li><strong>Sosial:</strong> Menikmati permainan kooperatif dengan aturan, ingin menyenangkan teman, lebih mampu bernegosiasi.</li>
                    <li><strong>Emosi:</strong> Memahami emosi orang lain, mampu mengelola frustrasi dengan lebih baik, menunjukkan rasa bangga atas pencapaian.</li>
                    <li><strong>Komunikasi:</strong> Berbicara dengan kalimat kompleks, menceritakan kembali cerita dengan detail, menggunakan kata-kata terkait waktu.</li>
                    <li><strong>Sensori:</strong> Menikmati aktivitas yang lebih kompleks seperti menggunting mengikuti pola, memiliki keseimbangan yang lebih baik (bermain ayunan, perosotan), tidak terlalu sensitif terhadap suara keras.</li>
                    <li><strong>Kognitif & Motorik:</strong> Menggambar orang dengan detail, menulis beberapa huruf, melompat tali, menangkap bola.</li>
                </ul>
                
                <h4>Usia 7-9 Tahun</h4>
                <ul className="knowledge-list">
                    <li><strong>Sosial:</strong> Memahami pentingnya aturan dalam permainan, membentuk persahabatan yang kuat, memahami sudut pandang orang lain, menikmati permainan tim.</li>
                    <li><strong>Emosi:</strong> Mengembangkan rasa percaya diri, mampu menggambarkan perasaan yang kompleks (malu, cemas), lebih mandiri secara emosional.</li>
                    <li><strong>Komunikasi:</strong> Mengikuti percakapan yang panjang, memahami humor, membaca buku secara mandiri.</li>
                    <li><strong>Sensori:</strong> Memiliki kesadaran tubuh yang baik untuk olahraga atau menari, mampu memfilter gangguan sensorik (fokus di tempat ramai), menikmati tantangan motorik (memanjat, bersepeda).</li>
                    <li><strong>Kognitif & Motorik:</strong> Tulisan tangan lebih rapi, koordinasi fisik baik untuk olahraga, mulai berpikir logis.</li>
                </ul>
            </>
        )
    }
];

const playIdeasData = {
    sensory: {
        touch: {
            title: 'Permainan Sentuhan (Taktil)',
            ideas: [
                { id: 't1', name: 'Slime Buatan Sendiri', description: 'Membuat slime dengan berbagai warna dan tekstur (glitter, manik-manik) untuk melatih otot tangan dan fokus.', youtube: 'https://www.youtube.com/results?search_query=diy+slime+for+kids' },
                { id: 't2', name: 'Pasir Kinetik Ajaib', description: 'Bermain dengan pasir yang mudah dibentuk dan tidak lengket. Anak bisa mencetak, memotong, dan membangun.', youtube: 'https://www.youtube.com/results?search_query=kinetic+sand+play' },
                { id: 't3', name: 'Cloud Dough (Adonan Awan)', description: 'Campuran tepung dan baby oil yang menghasilkan tekstur super lembut, cocok untuk sensory play yang menenangkan.', youtube: 'https://www.youtube.com/results?search_query=cloud+dough+recipe' },
                { id: 't4', name: 'Finger Painting (Melukis Jari)', description: 'Biarkan anak melukis langsung menggunakan jari dan cat non-toxic. Ekspresi seni yang bebas dan taktil.', youtube: 'https://www.youtube.com/results?search_query=finger+painting+for+toddlers' },
                { id: 't5', name: 'Playdough Aromaterapi', description: 'Membuat playdough sendiri dengan tambahan minyak esensial (lavender, lemon) untuk pengalaman yang menenangkan.', youtube: 'https://www.youtube.com/results?search_query=diy+aromatherapy+playdough' },
                { id: 't6', 'name': 'Sensory Bin Beras Pelangi', 'description': 'Beras yang diwarnai dengan pewarna makanan. Anak bisa menuang, menyendok, dan mencari mainan tersembunyi.', 'youtube': 'https://www.youtube.com/results?search_query=how+to+make+rainbow+rice' },
                { id: 't7', name: 'Water Beads', description: 'Bola-bola air yang licin dan kenyal. Seru untuk diremas, disendok, atau disortir berdasarkan warna.', youtube: 'https://www.youtube.com/results?search_query=water+beads+sensory+play' },
                { id: 't8', name: 'Oobleck (Cairan Ajaib)', description: 'Campuran tepung maizena dan air yang bisa berubah dari padat ke cair. Eksperimen sains yang seru!', youtube: 'https://www.youtube.com/results?search_query=oobleck+science+experiment' },
                { id: 't9', name: 'Mencuci Mainan di Busa Sabun', description: 'Aktivitas sederhana menggunakan air, sabun, dan mainan kotor. Melatih motorik halus dan kebersihan.', youtube: 'https://www.youtube.com/results?search_query=washing+toys+sensory+activity' },
                { id: 't10', name: 'Ice Block Treasure Hunt', description: 'Bekukan mainan kecil di dalam balok es. Anak bertugas "menyelamatkan" mainan dengan air hangat atau garam.', youtube: 'https://www.youtube.com/results?search_query=ice+block+excavation' },
                { id: 't11', name: 'Sensory Bag Tanpa Berantakan', description: 'Masukkan cat, gel rambut, atau shaving cream ke dalam kantong ziplock. Anak bisa meraba dan menggambar dari luar.', youtube: 'https://www.youtube.com/results?search_query=mess+free+sensory+bag' },
                { id: 't12', name: 'Jelly Dig (Gali Agar-Agar)', description: 'Sembunyikan mainan anti air di dalam agar-agar. Anak bisa menggali "harta karun" dengan sendok atau tangan.', youtube: 'https://www.youtube.com/results?search_query=jelly+sensory+bin' },
                { id: 't13', name: 'Mud Kitchen (Dapur Lumpur)', description: 'Biarkan anak bermain dengan tanah, air, daun, dan bunga di luar ruangan. Koneksi dengan alam yang baik.', youtube: 'https://www.youtube.com/results?search_query=diy+mud+kitchen+for+kids' },
                { id: 't14', name: 'Pasta Warna-warni', description: 'Rebus pasta dengan berbagai bentuk, beri pewarna, lalu biarkan anak merangkainya menjadi kalung atau bermain bebas.', youtube: 'https://www.youtube.com/results?search_query=dyed+pasta+sensory+play' },
                { id: 't15', name: 'Shaving Cream Art', description: 'Semprotkan shaving cream di nampan, tambahkan pewarna, dan biarkan anak menggambar atau mencampur warna.', youtube: 'https://www.youtube.com/results?search_query=shaving+cream+art+for+kids' },
                { id: 't16', name: 'Balon Taktil', description: 'Isi balon dengan berbagai material (beras, tepung, pasir, air) untuk ditebak dan dirasakan teksturnya.', youtube: 'https://www.youtube.com/results?search_query=sensory+balloons+activity' },
                { id: 't17', name: 'DIY Textured Board', description: 'Tempelkan berbagai bahan (kain flanel, amplas, kapas, kancing) di atas papan untuk dijelajahi oleh si kecil.', youtube: 'https://www.youtube.com/results?search_query=diy+texture+board+for+toddlers' },
                { id: 't18', 'name': 'Aquafaba Foam (Busa Vegan)', 'description': 'Busa aman dimakan yang terbuat dari air rendaman kacang chickpea. Alternatif seru selain busa sabun.', 'youtube': 'https://www.youtube.com/results?search_query=aquafaba+sensory+foam' },
                { id: 't19', 'name': 'Menggambar di Garam atau Gula', 'description': 'Tuang garam atau gula di atas nampan. Anak bisa menggunakan jari atau kuas untuk menulis dan menggambar.', 'youtube': 'https://www.youtube.com/results?search_query=salt+tray+writing+activity' },
                { id: 't20', 'name': 'Lendir Biji Chia (Edible Slime)', 'description': 'Slime yang aman jika tertelan, terbuat dari biji chia dan air. Cocok untuk anak yang lebih kecil.', 'youtube': 'https://www.youtube.com/results?search_query=edible+chia+seed+slime' }
            ]
        },
        visual: {
            title: 'Permainan Visual',
            ideas: [
                { id: 'v1', name: 'Botol Sensorik (Calming Jar)', description: 'Isi botol dengan air, glitter, dan lem. Efek visualnya saat dikocok sangat menenangkan dan menarik.', youtube: 'https://www.youtube.com/results?search_query=diy+calming+jar' },
                { id: 'v2', name: 'I Spy Bottle', description: 'Masukkan beras dan benda-benda kecil ke dalam botol. Anak bertugas mencari benda tersembunyi dengan memutar botol.', youtube: 'https://www.youtube.com/results?search_query=diy+i+spy+bottle' },
                { id: 'v3', name: 'Bermain dengan Meja Cahaya (Light Table)', description: 'Gunakan meja cahaya (atau buat versi DIY) untuk bermain dengan benda transparan, water beads, atau pasir.', youtube: 'https://www.youtube.com/results?search_query=diy+light+table+activities' },
                { id: 'v4', name: 'Eksperimen Campur Warna', description: 'Sediakan air berwarna (merah, kuning, biru) dan biarkan anak mencampurnya untuk menemukan warna baru.', youtube: 'https://www.youtube.com/results?search_query=color+mixing+science+for+kids' },
                { id: 'v5', name: 'Shadow Puppet (Wayang Bayangan)', description: 'Gunakan senter dan tangan atau guntingan kertas untuk membuat bayangan di dinding. Merangsang imajinasi.', youtube: 'https://www.youtube.com/results?search_query=shadow+puppet+show+for+kids' },
                { id: 'v6', name: 'Melukis dengan Es Batu Berwarna', description: 'Bekukan air berwarna di cetakan es. Gunakan es batu tersebut untuk "melukis" di atas kertas tebal.', youtube: 'https://www.youtube.com/results?search_query=ice+painting+for+kids' },
                { id: 'v7', name: 'Glow in the Dark Sensory Bin', description: 'Gunakan benda-benda yang menyala dalam gelap di dalam sebuah wadah di ruangan gelap. Pengalaman visual yang magis.', youtube: 'https://www.youtube.com/results?search_query=glow+in+the+dark+sensory+bin' },
                { id: 'v8', name: 'DIY Kaleidoscope', description: 'Buat kaleidoskop sederhana menggunakan tabung karton, kertas cermin, dan manik-manik berwarna.', youtube: 'https://www.youtube.com/results?search_query=diy+kaleidoscope+for+kids' },
                { id: 'v9', name: 'Nature Suncatcher', description: 'Kumpulkan bunga dan daun, lalu susun di atas kertas kontak transparan. Pajang di jendela agar terkena cahaya.', youtube: 'https://www.youtube.com/results?search_query=nature+suncatcher+craft' },
                { id: 'v10', name: 'Walking Water Experiment', description: 'Air berwarna "berjalan" dari satu gelas ke gelas lain melalui tisu. Eksperimen sains visual yang menakjubkan.', youtube: 'https://www.youtube.com/results?search_query=walking+water+experiment' },
                { id: 'v11', 'name': 'Cermin Simetri', 'description': 'Letakkan cermin di tengah gambar atau objek, dan amati bagaimana pantulannya menciptakan gambar yang simetris.', 'youtube': 'https://www.youtube.com/results?search_query=mirror+symmetry+activity+for+kids' },
                { id: 'v12', 'name': 'DIY Lava Lamp', 'description': 'Buat lampu lava non-listrik menggunakan minyak, air, pewarna, dan tablet effervescent. Visual yang memukau.', 'youtube': 'https://www.youtube.com/results?search_query=diy+lava+lamp+experiment' }
            ]
        },
        hearing: {
            title: 'Permainan Pendengaran',
            ideas: [
                { id: 'h1', name: 'Sound Shakers / Botol Suara', description: 'Isi beberapa botol dengan benda berbeda (beras, kancing, lonceng) untuk menghasilkan suara yang unik.', youtube: 'https://www.youtube.com/results?search_query=diy+sound+shakers+for+toddlers' },
                { id: 'h2', name: 'Listening Walk (Jalan Mendengar)', description: 'Ajak anak berjalan-jalan di sekitar rumah atau taman dan minta mereka menyebutkan semua suara yang didengar.', youtube: 'https://www.youtube.com/results?search_query=listening+walk+activity' },
                { id: 'h3', name: 'Tebak Suara Hewan', description: 'Putar rekaman suara hewan dan minta anak untuk menebak hewan apa itu. Bisa juga menirukan suaranya bersama.', youtube: 'https://www.youtube.com/results?search_query=animal+sounds+guessing+game' },
                { id: 'h4', name: 'DIY Rainstick', description: 'Buat stik hujan menggunakan tabung karton, paku/tusuk gigi, dan beras. Menghasilkan suara hujan yang menenangkan.', youtube: 'https://www.youtube.com/results?search_query=diy+rainstick+craft' },
                { id: 'h5', name: 'Drum Dapur', description: 'Gunakan panci, wajan, dan sendok kayu sebagai set drum. Cara seru untuk eksplorasi ritme dan volume.', youtube: 'https://www.youtube.com/results?search_query=kitchen+drum+set+for+kids' },
                { id: 'h6', name: 'Water Xylophone', description: 'Isi beberapa gelas dengan jumlah air yang berbeda. Pukul perlahan dengan sendok untuk mendengar nada yang berbeda.', youtube: 'https://www.youtube.com/results?search_query=water+xylophone+experiment' },
                { id: 'h7', name: 'Memecahkan Bubble Wrap', description: 'Selain sensasi taktil, suara letupan bubble wrap juga memberikan feedback pendengaran yang memuaskan.', youtube: 'https://www.youtube.com/results?search_query=bubble+wrap+fun+for+kids' },
                { id: 'h8', 'name': 'Mendengar Detak Jantung', 'description': 'Gunakan stetoskop mainan (atau yang asli dengan pengawasan) untuk mendengarkan detak jantung sendiri dan orang lain.', 'youtube': 'https://www.youtube.com/results?search_query=listening+to+heartbeat+activity+for+kids' }
            ]
        },
        smell_taste: {
            title: 'Permainan Penciuman & Pengecapan',
            ideas: [
                { id: 'st1', name: 'Scented Playdough', description: 'Tambahkan ekstrak vanila, bubuk kayu manis, atau minyak esensial ke dalam playdough buatan sendiri.', youtube: 'https://www.youtube.com/results?search_query=scented+playdough+recipe' },
                { id: 'st2', name: 'Spice Painting', description: 'Campurkan rempah-rempah beraroma (kayu manis, kunyit, paprika) dengan sedikit air untuk membuat cat alami.', youtube: 'https://www.youtube.com/results?search_query=spice+painting+for+kids' },
                { id: 'st3', name: 'Botol Misteri Aroma', description: 'Masukkan kapas yang diberi aroma berbeda (kopi, lemon, mint) ke dalam botol buram. Minta anak menebak aromanya.', youtube: 'https://www.youtube.com/results?search_query=smelling+jars+activity' },
                { id: 'st4', name: 'Blindfolded Taste Test', description: 'Tutup mata anak dan berikan potongan kecil buah atau sayur. Minta mereka menebak apa yang mereka makan.', youtube: 'https://www.youtube.com/results?search_query=blindfolded+taste+test+for+kids' },
                { id: 'st5', name: 'Membuat Air Rasa Buah (Infused Water)', description: 'Ajak anak memasukkan potongan buah (lemon, stroberi, timun) ke dalam air untuk menciptakan minuman sehat.', youtube: 'https://www.youtube.com/results?search_query=fruit+infused+water+for+kids' },
                { id: 'st6', name: 'Menjelajahi Kebun Herbal', description: 'Jika memungkinkan, ajak anak menyentuh dan mencium aroma daun mint, rosemary, atau kemangi.', youtube: 'https://www.youtube.com/results?search_query=exploring+herb+garden+with+kids' },
                { id: 'st7', 'name': 'Edible Finger Paint', 'description': 'Buat cat yang aman dimakan menggunakan yogurt dan pewarna makanan. Anak bisa melukis dan menjilat jarinya.', 'youtube': 'https://www.youtube.com/results?search_query=edible+finger+paint+recipe' },
                { id: 'st8', 'name': 'Membuat Roti atau Kue', 'description': 'Proses mengaduk, memanggang, dan mencium aroma roti yang baru matang adalah pengalaman multisensori.', 'youtube': 'https://www.youtube.com/results?search_query=baking+with+toddlers' }
            ]
        },
        balance_movement: {
            title: 'Permainan Keseimbangan & Gerak',
            ideas: [
                { id: 'bm1', name: 'Halang Rintang Dalam Rumah', description: 'Buat jalur halang rintang menggunakan bantal, kursi, dan selimut untuk anak merangkak, melompat, dan memanjat.', youtube: 'https://www.youtube.com/results?search_query=indoor+obstacle+course+for+kids' },
                { id: 'bm2', name: 'Animal Walks (Jalan Meniru Hewan)', description: 'Ajak anak berjalan seperti kepiting, merangkak seperti beruang, atau melompat seperti katak. Melatih kekuatan inti.', youtube: 'https://www.youtube.com/results?search_query=animal+walks+for+kids' },
                { id: 'bm3', name: 'Meniti Garis', description: 'Buat garis lurus, zig-zag, atau spiral di lantai dengan selotip. Minta anak berjalan di atasnya tanpa keluar jalur.', youtube: 'https://www.youtube.com/results?search_query=balance+beam+tape+line' },
                { id: 'bm4', name: 'Yoga Anak', description: 'Ikuti video yoga untuk anak-anak yang meniru pose hewan atau alam. Baik untuk fleksibilitas dan kesadaran tubuh.', youtube: 'https://www.youtube.com/results?search_query=kids+yoga' },
                { id: 'bm5', name: 'Menari dengan Musik (Freeze Dance)', description: 'Putar musik dan ajak anak menari. Saat musik berhenti, semua harus diam mematung. Melatih kontrol tubuh.', youtube: 'https://www.youtube.com/results?search_query=freeze+dance+song' },
                { id: 'bm6', name: 'Bermain Ayunan', description: 'Gerakan mengayun maju mundur sangat baik untuk menstimulasi sistem vestibular (keseimbangan).', youtube: 'https://www.youtube.com/results?search_query=benefits+of+swinging+for+toddlers' },
                { id: 'bm7', name: 'Melompat di Trampolin (Mini)', description: 'Melompat memberikan input proprioseptif yang kuat, membantu anak merasa lebih teratur dan sadar akan tubuhnya.', youtube: 'https://www.youtube.com/results?search_query=mini+trampoline+for+kids' },
                { id: 'bm8', 'name': 'Mendorong atau Menarik Benda Berat', 'description': 'Aktivitas seperti mendorong troli belanja mainan atau menarik gerobak berisi buku memberikan input kerja berat (heavy work).', 'youtube': 'https://www.youtube.com/results?search_query=heavy+work+activities+for+kids' },
                { id: 'bm9', 'name': 'Permainan Balon', 'description': 'Melempar dan menjaga balon agar tidak jatuh ke lantai melatih koordinasi mata-tangan dan gerakan tubuh yang terkontrol.', 'youtube': 'https://www.youtube.com/results?search_query=keepy+uppy+balloon+game' },
                { id: 'bm10', 'name': 'Berjalan di Atas Bantal', 'description': 'Susun bantal di lantai dan minta anak berjalan di atasnya. Ini menantang keseimbangan karena permukaannya tidak stabil.', 'youtube': 'https://www.youtube.com/results?search_query=walking+on+pillows+activity' }
            ]
        }
    },
    science: {
        title: 'Eksperimen Sains',
        ideas: [
            { id: 'sci1', name: 'Volcano Eruption (Letusan Gunung Berapi)', description: 'Campur baking soda, sabun cair, dan cuka berwarna untuk membuat efek letusan. Melatih observasi, sebab-akibat, dan rasa ingin tahu.', youtube: 'https://www.youtube.com/watch?v=BL6kzZ3fL0c' },
            { id: 'sci2', name: 'Magic Milk (Susu Ajaib)', description: 'Campurkan susu cair dengan tetesan pewarna makanan dan sabun cuci piring. Warna akan “menari” di permukaan.', youtube: 'https://www.youtube.com/watch?v=Hrq5zQ0KfYg' },
            { id: 'sci3', name: 'Rainbow in a Jar', description: 'Gunakan air gula dengan berbagai kepadatan dan warna untuk membuat pelangi di botol.', youtube: 'https://www.youtube.com/watch?v=kjzLbd7YvtY' },
            { id: 'sci4', name: 'Walking Water', description: 'Isi gelas dengan air berwarna, hubungkan dengan tisu gulung — air “berjalan” ke gelas kosong.', youtube: 'https://www.youtube.com/watch?v=fD2Yq8k7V2Y' },
            { id: 'sci5', name: 'Dancing Raisins', description: 'Masukkan kismis ke dalam soda. Kismis akan naik-turun karena gelembung karbon dioksida.', youtube: 'https://www.youtube.com/watch?v=1YQ4t2zS9gQ' },
            { id: 'sci6', name: 'Balloon Rocket', description: 'Tiup balon dan pasang di tali dengan sedotan. Saat dilepaskan, balon meluncur seperti roket.', youtube: 'https://www.youtube.com/watch?v=JXx9bXg0r0s' },
            { id: 'sci7', name: 'Ice Excavation', description: 'Bekukan mainan kecil dalam wadah air. Anak menggunakan air hangat, garam, atau sendok untuk “menyelamatkan” mainan.', youtube: 'https://www.youtube.com/watch?v=JluO0Lz0V6U' },
            { id: 'sci8', name: 'Color Mixing with Light', description: 'Gunakan senter dan kertas warna merah, biru, kuning. Arahkan cahaya ke dinding untuk melihat warna baru terbentuk.', youtube: 'https://www.youtube.com/watch?v=vQnvq2tKcyo' },
            { id: 'sci9', name: 'Oobleck (Cairan Aneh dari Tepung Maizena)', description: 'Campur maizena dan air (2:1). Ketika ditekan jadi padat, saat dilepas jadi cair.', youtube: 'https://www.youtube.com/watch?v=YlSRbYMy9rE' },
            { id: 'sci10', name: 'Floating Egg', description: 'Bandingkan telur dalam air biasa dan air garam. Telur di air garam akan mengapung.', youtube: 'https://www.youtube.com/watch?v=OyK5NwNX7Fs' }
        ]
    },
    household: {
        title: 'Permainan Kemandirian (Life Skills)',
        ideas: [
            { id: 'hh1', name: 'Menyusun Piring & Sendok di Meja', description: 'Anak belajar table setting sederhana untuk makan bersama. Melatih koordinasi tangan, tanggung jawab, dan kerapian.', youtube: 'https://www.youtube.com/watch?v=0zKkT8lVUBo' },
            { id: 'hh2', name: 'Melipat Handuk Kecil', description: 'Gunakan handuk warna-warni dan ajarkan cara melipat. Bisa sambil bermain peran “membantu mama di rumah.”', youtube: 'https://www.youtube.com/watch?v=v95C_dAVvEU' },
            { id: 'hh3', name: 'Memeras Spons Air', description: 'Anak memindahkan air dari satu wadah ke wadah lain dengan spons. Melatih kekuatan tangan dan kesabaran.', youtube: 'https://www.youtube.com/watch?v=z0sm4we3_yY' },
            { id: 'hh4', name: 'Mencuci Mainan', description: 'Gunakan baskom air sabun dan sikat kecil. Anak mencuci mobil mainan atau hewan plastik.', youtube: 'https://www.youtube.com/watch?v=ptbSmqLJ8aA' },
            { id: 'hh5', name: 'Menyapu dengan Sapu Mini', description: 'Anak belajar membersihkan area bermain menggunakan sapu kecil. Bisa dibuat lomba ringan.', youtube: 'https://www.youtube.com/watch?v=Vf3S3mA0gn8' },
            { id: 'hh6', name: 'Menyortir Baju Berdasarkan Warna', description: 'Anak memisahkan pakaian putih, warna, dan gelap sebelum dicuci.', youtube: 'https://www.youtube.com/watch?v=HzgTkT2m3jc' },
            { id: 'hh7', name: 'Menyiram Tanaman', description: 'Anak menyiram tanaman menggunakan botol semprot. Melatih tanggung jawab dan kasih terhadap alam.', youtube: 'https://www.youtube.com/watch?v=sKZf8D7HyBs' },
            { id: 'hh8', name: 'Membuat Snack Sendiri (Cooking Play)', description: 'Anak menyiapkan roti isi sederhana atau salad buah dengan pendampingan.', youtube: 'https://www.youtube.com/watch?v=6XyOOVxj3k8' },
            { id: 'hh9', name: 'Mengelap Meja / Membersihkan Permukaan', description: 'Anak menggunakan lap basah untuk membersihkan meja setelah bermain.', youtube: 'https://www.youtube.com/watch?v=FfjtuVb6lRw' },
            { id: 'hh10', name: 'Menata Sepatu di Rak', description: 'Anak belajar menyusun dan merapikan sepatu setelah digunakan.', youtube: 'https://www.youtube.com/watch?v=FzE6oE1Ud1E' }
        ]
    },
    tradisional: {
        title: 'Permainan Tradisional',
        ideas: [
            { id: 'tr1', name: 'Petak Umpet', description: 'Permainan klasik di mana satu orang mencari teman-temannya yang bersembunyi. Melatih kesabaran, strategi, dan sportivitas.', youtube: 'https://www.youtube.com/watch?v=S7p-8_aW-J0' },
            { id: 'tr2', name: 'Gobak Sodor', description: 'Permainan tim di mana satu tim menjaga garis agar lawan tidak bisa lewat. Melatih kerja sama tim, kelincahan, dan strategi.', youtube: 'https://www.youtube.com/watch?v=k3-fQh-z_tI' },
            { id: 'tr3', name: 'Engklek (Permainan Sunda Manda)', description: 'Melompat dengan satu kaki di atas pola yang digambar di tanah. Melatih keseimbangan, motorik kasar, dan konsentrasi.', youtube: 'https://www.youtube.com/watch?v=Yf-4q-z8W-k' },
            { id: 'tr4', name: 'Lompat Tali Karet', description: 'Melompati tali yang dirangkai dari karet gelang. Ketinggian tali akan terus bertambah. Melatih ketangkasan dan motorik kasar.', youtube: 'https://www.youtube.com/watch?v=8hA0oXoYx9s' },
            { id: 'tr5', name: 'Congklak (Dakon)', description: 'Permainan papan strategis dengan biji-bijian yang dipindahkan dari satu lubang ke lubang lain. Melatih berhitung dan strategi.', youtube: 'https://www.youtube.com/watch?v=S5V4A1hD6tM' },
            { id: 'tr6', name: 'Kelereng (Gundu)', description: 'Menyentil kelereng sendiri agar mengenai kelereng lawan di dalam sebuah lingkaran. Melatih fokus dan motorik halus.', youtube: 'https://www.youtube.com/watch?v=LqA-9k4Ld1E' },
            { id: 'tr7', name: 'Egrang Batok Kelapa', description: 'Berjalan menggunakan dua batok kelapa yang diberi tali. Tantangan seru untuk melatih keseimbangan dan koordinasi.', youtube: 'https://www.youtube.com/watch?v=wX-yA7-c_qY' },
            { id: 'tr8', name: 'Bermain Layang-layang', description: 'Membuat atau membeli layang-layang dan menerbangkannya di lapangan terbuka. Aktivitas outdoor yang menyenangkan.', youtube: 'https://www.youtube.com/watch?v=s3q_c5e_e6w' },
            { id: 'tr9', name: 'Gasing', description: 'Memutar gasing dengan lilitan tali agar bisa berputar selama mungkin. Melatih keterampilan motorik dan kesabaran.', youtube: 'https://www.youtube.com/watch?v=p4vA4Uu7oWw' },
            { id: 'tr10', name: 'Ular Naga Panjang', description: 'Anak-anak berbaris sambil bernyanyi dan melewati \'gerbang\' tangan. Melatih sosialisasi dan mengikuti aturan bersama.', youtube: 'https://www.youtube.com/watch?v=uD9BTV57n1E' },
            { id: 'tr11', name: 'Bentengan', description: 'Dua tim berusaha merebut \'benteng\' lawan sambil menghindari ditangkap. Permainan lari yang melatih kecepatan dan strategi tim.', youtube: 'https://www.youtube.com/watch?v=hVfQWzUvL9Y' }
        ]
    }
};

const assessmentQuestions = {
    initial: {
        title: 'Asesmen Awal (Pertemuan Pertama)',
        parts: [
            {
                title: 'Observasi Awal Anak',
                type: 'checklist',
                options: ['Ya', 'Kadang', 'Belum Terlihat'],
                questions: [
                    { id: 'initial_q1', text: 'Anak menunjukkan minat untuk bermain bersama teman.' },
                    { id: 'initial_q2', text: 'Anak memahami instruksi sederhana dari guru/orang tua.' },
                    { id: 'initial_q3', text: 'Anak mau berbagi mainan dengan teman.' },
                    { id: 'initial_q4', text: 'Anak bisa menunggu giliran saat bermain.' },
                    { id: 'initial_q5', text: 'Anak mengekspresikan perasaan dengan cara yang wajar.' },
                    { id: 'initial_q6', text: 'Anak terlihat nyaman dengan lingkungan baru.' },
                    { id: 'initial_q7', text: 'Anak merespons saat diajak berbicara atau dipanggil.' },
                    { id: 'initial_q8', text: 'Anak menunjukkan rasa ingin tahu terhadap aktivitas.' },
                    { id: 'initial_q9', text: 'Anak menunjukkan kemampuan motorik (kasar/halus) sesuai usianya.' },
                    { id: 'initial_q10', text: 'Anak menunjukkan antusiasme selama bermain.' },
                ]
            },
        ]
    },
    mid: {
        title: 'Evaluasi Tengah (Setelah 3 Kali Playdate)',
        parts: [
            {
                title: 'Perkembangan Sosial & Emosi',
                type: 'scale',
                options: ['1', '2', '3', '4', '5'],
                questions: [
                    { id: 'mid_q1', text: 'Anak mulai menyapa teman dengan spontan.' },
                    { id: 'mid_q2', text: 'Anak dapat bekerja sama dalam kelompok kecil.' },
                    { id: 'mid_q3', text: 'Anak mampu mengelola kekecewaan dengan lebih baik.' },
                    { id: 'mid_q4', text: 'Anak mulai menunjukkan empati (menolong teman, berbagi).' },
                    { id: 'mid_q5', text: 'Anak menunjukkan kepercayaan diri lebih besar.' },
                ]
            },
            {
                title: 'Perkembangan Komunikasi',
                type: 'scale',
                options: ['1', '2', '3', '4', '5'],
                questions: [
                    { id: 'mid_q6', text: 'Anak merespons saat diajak bicara oleh teman.' },
                    { id: 'mid_q7', text: 'Anak bisa menyampaikan keinginan dengan kalimat sederhana.' },
                    { id: 'mid_q8', text: 'Anak mulai berani memimpin atau mengajak teman bermain.' },
                    { id: 'mid_q9', text: 'Anak memahami aturan permainan dengan lebih baik.' },
                ]
            },
            {
                title: 'Aspek Sensory & Motorik',
                type: 'scale',
                options: ['1', '2', '3', '4', '5'],
                questions: [
                     { id: 'mid_q10', text: 'Anak menikmati permainan dengan beragam tekstur (air, pasir, cat).' },
                     { id: 'mid_q11', text: 'Anak mampu mengontrol gerakan tubuh dalam aktivitas motorik kasar.' },
                     { id: 'mid_q12', text: 'Anak mampu memusatkan perhatian pada satu aktivitas sensori selama 5 menit.' },
                ]
            }
        ]
    },
    final: {
        title: 'Evaluasi Akhir (Setelah 5 Kali Playdate)',
        parts: [
            {
                title: 'Checklist Akhir Perkembangan Anak',
                type: 'checklist',
                options: ['Ya', 'Kadang', 'Tidak'],
                questions: [
                    { id: 'final_q1', text: 'Anak menunjukkan peningkatan kemampuan bersosialisasi.' },
                    { id: 'final_q2', text: 'Anak menikmati waktu bermain bersama teman.' },
                    { id: 'final_q3', text: 'Anak menunjukkan empati atau perhatian terhadap teman.' },
                    { id: 'final_q4', text: 'Anak dapat mengikuti kegiatan hingga selesai.' },
                    { id: 'final_q5', text: 'Anak bisa menyampaikan pendapat/keinginan dengan jelas.' },
                    { id: 'final_q6', text: 'Anak menunjukkan regulasi emosi lebih baik (lebih tenang, tidak mudah marah/menangis).' },
                    { id: 'final_q7', text: 'Anak berani mencoba aktivitas baru tanpa rasa takut.' },
                    { id: 'final_q8', text: 'Anak lebih percaya diri di lingkungan sosial.' },
                    { id: 'final_q9', text: 'Anak menunjukkan kemampuan berbagi peran dalam permainan.'},
                    { id: 'final_q10', text: 'Anak mulai menunjukkan kesadaran sosial (minta maaf, terima kasih).'},
                    { id: 'final_q11', text: 'Anak mampu mengatasi rasa canggung dalam situasi sosial baru.'},
                    { id: 'final_q12', text: 'Anak mampu menenangkan diri setelah merasa kecewa tanpa bantuan.'},
                ]
            }
        ]
    }
};

// --- SCREENS ---
const HomeScreen = () => {
    const welcomeText = "welcome to playdate connection, aplikasi playdate yang mewadahi kebutuhan anak-anak orang tua dan guru. Tumbuh bersama dengan welas asih dan penuh inspirasi";

    const speakWelcomeMessage = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(welcomeText);
            
            const voices = window.speechSynthesis.getVoices();
            const indonesianFemaleVoice = voices.find(voice => voice.lang === 'id-ID' && voice.name.includes('Female'));
            
            utterance.voice = indonesianFemaleVoice || null;
            utterance.lang = 'id-ID';
            utterance.pitch = 1.4; // Higher pitch for a more child-like voice
            utterance.rate = 1.1;   // Slightly faster
            
            window.speechSynthesis.speak(utterance);
        } else {
            alert('Maaf, browser Anda tidak mendukung fitur suara ini.');
        }
    };
    
    useEffect(() => {
        // Ensure voices are loaded before trying to use them
        if ('speechSynthesis' in window) {
            window.speechSynthesis.onvoiceschanged = () => {
                // Voices loaded
            };
        }
    }, []);


    return (
        <div className="screen home-screen">
            <div className="welcome-card">
                <AnimatedKidsIllustration />
                <div className="welcome-text-container">
                    <p className="typing-animation">{welcomeText}</p>
                </div>
                <button onClick={speakWelcomeMessage} className="sound-button" aria-label="Dengarkan Sambutan">
                    <IconSound /> Dengarkan Sambutan
                </button>
            </div>
        </div>
    );
};

const TeacherHijabAvatar = () => (
    <svg className="avatar-large" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="48" fill="#7986CB"/>
        <path d="M50 98C76.5097 98 98 76.5097 98 50C98 23.4903 76.5097 2 50 2C23.4903 2 2 23.4903 2 50C2 76.5097 23.4903 98 50 98Z" fill="#F3E5F5"/>
        <path d="M25 82C28.3333 91.3333 40.8 100.8 50 98C59.2 95.2 65.5 86.8333 69 82C72.5 77.1667 76.4 69.2 75 50C73.6 30.8 69 22.8333 65.5 20C62 17.1667 55.7 17.2 50 20C44.3 22.8 38.3333 27.6667 35 32C31.6667 36.3333 24.6 47.8 25 56C25.4 64.2 25 82 25 82Z" fill="#CE93D8"/>
        <path d="M68 81C70.6667 77.6667 73.4 71.4 72 61C70.6 50.6 66.8333 46.1667 64 45C61.1667 43.8333 55.8 45.4 51.5 47C47.2 48.6 42.1667 52.8333 39.5 56C36.8333 59.1667 32.5 68.6 35 74C37.5 79.4 46.8333 82.8333 51.5 82C56.1667 81.1667 63.3333 86.3333 68 81Z" fill="#F3E5F5"/>
        <circle cx="46" cy="58" r="3" fill="#333"/>
        <circle cx="59" cy="58" r="3" fill="#333"/>
        <path d="M50 65C52 67 55 67 57 65" stroke="#333" strokeWidth="2" strokeLinecap="round"/>
    </svg>
);

const ProfileScreen = ({ userProfile, onSave }: { userProfile: UserProfile, onSave: (profile: UserProfile) => void }) => {
    const [formData, setFormData] = useState(userProfile);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        setFormData(userProfile);
    }, [userProfile]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNumericInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: parseInt(value) || 0 }));
    };

    const handleRoleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newRole = e.target.value as UserRole;
        if (newRole === 'parent') {
            setFormData({
                role: 'parent',
                childName: 'Nama Anak Baru',
                childAge: 5,
                childAvatar: avatars[0],
                location: 'Lokasi Baru',
                playPreference: '',
            });
        } else {
            setFormData({
                role: 'teacher',
                id: Date.now(), // simple unique ID for new teachers
                name: 'Nama Guru Baru',
                photoUrl: '', // Will be handled by avatar
                background: '',
                experience: '',
            });
        }
    };
    
    const handleAvatarChange = (avatarUrl: string) => {
        if (formData.role === 'parent') {
             setFormData(prev => ({ ...prev, childAvatar: avatarUrl }));
        }
    };


    const handleSave = () => {
        onSave(formData);
        setIsEditing(false);
        alert("Profil berhasil disimpan!");
    };
    
    const renderParentForm = (data: ParentProfileData) => (
        <>
            <img src={data.childAvatar} alt="Anak" className="avatar-large" />
             {isEditing && (
                <div className="avatar-picker-container">
                    <label>Pilih Avatar Anak</label>
                    <div className="avatar-picker">
                        {avatars.map(avatar => (
                            <img
                                key={avatar}
                                src={avatar}
                                alt="Avatar Option"
                                className={`avatar-option ${data.childAvatar === avatar ? 'selected' : ''}`}
                                onClick={() => handleAvatarChange(avatar)}
                            />
                        ))}
                    </div>
                </div>
            )}
            <div className="form-group">
                <label>Nama Anak</label>
                <input type="text" name="childName" value={data.childName} onChange={handleInputChange} disabled={!isEditing} />
            </div>
            <div className="form-group">
                <label>Usia Anak</label>
                <input type="number" name="childAge" value={data.childAge} onChange={handleNumericInputChange} disabled={!isEditing} />
            </div>
            <div className="form-group">
                <label>Wilayah</label>
                <input type="text" name="location" value={data.location} onChange={handleInputChange} disabled={!isEditing} />
            </div>
             <div className="form-group">
                <label>Preferensi Permainan</label>
                <textarea name="playPreference" value={data.playPreference} onChange={handleInputChange} disabled={!isEditing}></textarea>
            </div>
        </>
    );

    const renderTeacherForm = (data: TeacherProfileData) => (
         <>
            <TeacherHijabAvatar />
            <div className="avatar-input-group">
                 <p>Avatar default telah disediakan. Anda bisa menambahkan URL foto profesional di bawah ini untuk menggantinya.</p>
            </div>
            <div className="form-group">
                <label>Nama Guru & Gelar</label>
                <input type="text" name="name" value={data.name} onChange={handleInputChange} disabled={!isEditing} placeholder="Contoh: Ibu Sarah, M.Psi." />
            </div>
            <div className="form-group">
                <label>Latar Belakang Pendidikan</label>
                <input type="text" name="background" value={data.background} onChange={handleInputChange} disabled={!isEditing} placeholder="Contoh: S2 Psikologi Anak" />
            </div>
            <div className="form-group">
                <label>Pengalaman Mengajar</label>
                <input type="text" name="experience" value={data.experience} onChange={handleInputChange} disabled={!isEditing} placeholder="Contoh: 10 tahun di PAUD inklusi" />
            </div>
            <div className="form-group">
                <label>URL Foto Profesional (Opsional)</label>
                <input type="text" name="photoUrl" value={data.photoUrl} onChange={handleInputChange} disabled={!isEditing} placeholder="https://... (ganti avatar default)" />
            </div>
        </>
    );


    return (
        <div className="screen">
            <h2>Profil Saya</h2>
            <div className="profile-card-large">
                {isEditing && (
                    <div className="form-group role-selector">
                        <label>Saya adalah:</label>
                        <div>
                            <label><input type="radio" name="role" value="parent" checked={formData.role === 'parent'} onChange={handleRoleChange} /> Orang Tua</label>
                            <label><input type="radio" name="role" value="teacher" checked={formData.role === 'teacher'} onChange={handleRoleChange} /> Guru</label>
                        </div>
                    </div>
                )}
                
                {formData.role === 'parent' ? renderParentForm(formData) : renderTeacherForm(formData as TeacherProfileData)}

                {isEditing ? (
                    <button className="cta-button-large" onClick={handleSave}>Simpan Profil</button>
                ) : (
                    <button className="cta-button-large" onClick={() => setIsEditing(true)}>Ubah Profil</button>
                )}
            </div>
        </div>
    );
};


const ConsultationScreen = ({ teachers, onStartChat }: { teachers: TeacherProfileData[], onStartChat: (teacher: TeacherProfileData) => void }) => {
    return (
        <div className="screen">
            <h2>Konsultasi dengan Guru</h2>
            <p className="screen-subtitle">Dapatkan dukungan dan saran dari para ahli di bidang perkembangan anak.</p>
            <div className="list">
                {teachers.map(teacher => (
                    <div key={teacher.id} className="card teacher-profile-card">
                        {teacher.photoUrl ? (
                            <img src={teacher.photoUrl} alt={teacher.name} className="teacher-photo" />
                        ) : (
                            <div className="teacher-photo-placeholder"><TeacherHijabAvatar /></div>
                        )}
                        <div className="teacher-info">
                            <h3>{teacher.name}</h3>
                            <p className="teacher-detail"><strong>Pendidikan:</strong> {teacher.background}</p>
                            <p className="teacher-detail"><strong>Pengalaman:</strong> {teacher.experience}</p>
                            <button 
                                onClick={() => onStartChat(teacher)}
                                className="cta-button chat-button"
                            >
                                Chat Sekarang
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ChatScreen = ({ teacher, messages, onSendMessage, onEndChat }: { teacher: TeacherProfileData, messages: ChatMessage[], onSendMessage: (teacherId: number, text: string) => void, onEndChat: () => void }) => {
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = React.useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim()) {
            onSendMessage(teacher.id, newMessage);
            setNewMessage('');
        }
    };
    
    return (
        <div className="screen chat-screen">
            <div className="chat-header">
                <button className="back-button" onClick={onEndChat}>&larr;</button>
                <img src={teacher.photoUrl || 'default_avatar_url'} alt={teacher.name} onError={(e) => (e.currentTarget.style.display = 'none')} />
                <div className="chat-header-info">
                    <h3>{teacher.name}</h3>
                    <p>Online</p>
                </div>
            </div>
            <div className="chat-messages-container">
                {messages.map((msg, index) => (
                    <div key={index} className={`chat-message ${msg.sender}`}>
                        <p>{msg.text}</p>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form className="chat-input-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Ketik pesan..."
                />
                <button type="submit">Kirim</button>
            </form>
        </div>
    );
};


// (Unchanged components: DistrictScreen, ScheduleScreen, RecommendationsScreen, KnowledgeScreen, PlayIdeasScreen, EvaluationScreen)
// ...
const DistrictScreen = () => {
    const [view, setView] = useState<'select' | 'join' | 'make'>('select');
    
    // State for Join Playdate
    const [filterRegion, setFilterRegion] = useState(regions[0]);
    const [filterAge, setFilterAge] = useState<'tk' | 'sd'>('tk');

    // State for Make Playdate
    const [newEvent, setNewEvent] = useState({
        title: '',
        region: regions[0],
        ageCategory: 'tk',
        description: '',
        hostWhatsapp: '',
    });

    const handleCreateEvent = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, this would be sent to a server
        console.log("New Playdate Created:", newEvent);
        alert(`Playdate "${newEvent.title}" berhasil dibuat!`);
        setView('select'); // Go back to selection
    };

    const filteredEvents = playdateEvents.filter(event => event.region === filterRegion && event.ageCategory === filterAge);

    if (view === 'select') {
        return (
             <div className="screen">
                <IllustrationKite />
                <IllustrationBlocks />
                <h2>Cari & Buat Playdate</h2>
                <div className="mode-selector">
                    <button onClick={() => setView('join')}>
                        <IconKidsPlaying />
                        <h3>Join Playdate</h3>
                        <p>Cari dan ikuti playdate yang sudah ada di sekitarmu.</p>
                    </button>
                    <button onClick={() => setView('make')}>
                        <IconParty />
                        <h3>Make a Playdate</h3>
                        <p>Buat acaramu sendiri dan undang teman-teman baru.</p>
                    </button>
                </div>
            </div>
        );
    }

    if (view === 'join') {
        return (
            <div className="screen">
                <button className="back-button" onClick={() => setView('select')}>&larr; Kembali</button>
                <h2>Join a Playdate</h2>
                <form className="join-form">
                    <div className="form-group">
                        <label>Pilih Kecamatan</label>
                        <select value={filterRegion} onChange={e => setFilterRegion(e.target.value)}>
                            {regions.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                     <div className="form-group">
                        <label>Preferensi Usia Anak</label>
                        <select value={filterAge} onChange={e => setFilterAge(e.target.value as 'tk' | 'sd')}>
                            {Object.entries(ageCategories).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
                        </select>
                    </div>
                </form>

                <div className="list">
                    {filteredEvents.length > 0 ? filteredEvents.map(event => (
                        <div key={event.id} className="card event-card">
                            <h3>{event.title}</h3>
                            <span className="event-tag">{event.region}</span>
                            <span className="event-tag age-tag">{ageCategories[event.ageCategory as 'tk'|'sd']}</span>
                            <p>{event.description}</p>
                            <a href={`https://wa.me/${event.hostWhatsapp}`} target="_blank" rel="noopener noreferrer" className="cta-button">
                                Hubungi Host
                            </a>
                        </div>
                    )) : <p className="empty-state">Tidak ada playdate yang sesuai.</p>}
                </div>
            </div>
        );
    }
    
    if (view === 'make') {
        return (
             <div className="screen">
                <button className="back-button" onClick={() => setView('select')}>&larr; Kembali</button>
                <h2>Make a Playdate</h2>
                <form className="make-form card" onSubmit={handleCreateEvent}>
                    <div className="form-group">
                        <label>Judul Playdate</label>
                        <input type="text" placeholder="Contoh: Main Bola di Taman" required onChange={e => setNewEvent({...newEvent, title: e.target.value})} />
                    </div>
                     <div className="form-group">
                        <label>Wilayah</label>
                        <select required onChange={e => setNewEvent({...newEvent, region: e.target.value})}>
                            {regions.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                     <div className="form-group">
                        <label>Kategori Umur</label>
                         <select required onChange={e => setNewEvent({...newEvent, ageCategory: e.target.value})}>
                            {Object.entries(ageCategories).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
                        </select>
                    </div>
                     <div className="form-group">
                        <label>Deskripsi Singkat</label>
                        <textarea placeholder="Jelaskan sedikit tentang acaramu..." required onChange={e => setNewEvent({...newEvent, description: e.target.value})}></textarea>
                    </div>
                    <div className="form-group">
                        <label>Kontak WhatsApp Host</label>
                        <input type="tel" placeholder="628123456xxxx" required onChange={e => setNewEvent({...newEvent, hostWhatsapp: e.target.value})} />
                    </div>
                    <button type="submit" className="cta-button-large">Buat Playdate</button>
                </form>
            </div>
        )
    }

    return null;
};

const CalendarView = ({ events }: { events: ScheduledPlaydate[] }) => {
    const [currentDate, setCurrentDate] = useState(new Date(2025, 0)); // Start in 2025

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const calendarDays = [];
        for (let i = 0; i < firstDayOfMonth; i++) {
            calendarDays.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
        }

        const today = new Date();
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
            const dayEvents = events.filter(e => e.date === dateStr);
            
            const dayClasses = `calendar-day ${isToday ? 'current-day' : ''} ${dayEvents.length > 0 ? 'has-event' : ''}`;

            calendarDays.push(
                <div key={day} className={dayClasses}>
                    <span>{day}</span>
                </div>
            );
        }

        return calendarDays;
    };

    return (
        <div className="calendar-container card">
            <div className="calendar-header">
                <button onClick={handlePrevMonth}>&lt;</button>
                <h3>{currentDate.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</h3>
                <button onClick={handleNextMonth}>&gt;</button>
            </div>
            <div className="calendar-weekdays">
                <div>Min</div><div>Sen</div><div>Sel</div><div>Rab</div><div>Kam</div><div>Jum</div><div>Sab</div>
            </div>
            <div className="calendar-grid">
                {renderCalendar()}
            </div>
        </div>
    );
};


const ScheduleScreen = () => {
    const [view, setView] = useState<'list' | 'form' | 'calendar'>('list');
    const [events, setEvents] = useState<ScheduledPlaydate[]>(initialScheduledPlaydates);
    const [newEvent, setNewEvent] = useState<Omit<ScheduledPlaydate, 'id'>>({
        title: '',
        date: '',
        location: '',
        quota: 0,
        hostName: '',
        hostWhatsapp: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setNewEvent(prev => ({
            ...prev,
            [name]: type === 'number' ? parseInt(value) || 0 : value
        }));
    };

    const handleSaveEvent = (e: React.FormEvent) => {
        e.preventDefault();
        const newPlaydate: ScheduledPlaydate = {
            id: Date.now(),
            ...newEvent
        };
        const updatedEvents = [...events, newPlaydate].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setEvents(updatedEvents);
        alert(`Jadwal "${newEvent.title}" berhasil dibuat!`);
        setView('list'); 
    };

    const formatDate = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    };
    
    const sortedEvents = [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const renderContent = () => {
        if (view === 'list') {
            return (
                 <div className="schedule-list">
                    {sortedEvents.length > 0 ? sortedEvents.map(event => (
                        <div key={event.id} className="card schedule-card">
                            <h3>{event.title}</h3>
                            <div className="details">
                                <div className="detail-item"><IconCalendar /> <span>{formatDate(event.date)}</span></div>
                                <div className="detail-item"><IconMapPin /> <span>{event.location}</span></div>
                                <div className="detail-item"><IconUserGroup /> <span>Kuota: {event.quota} anak</span></div>
                                <div className="detail-item"><IconUser /> <span>Host: {event.hostName}</span></div>
                            </div>
                            <a href={`https://wa.me/${event.hostWhatsapp}?text=Halo%20${event.hostName},%20saya%20tertarik%20dengan%20playdate%20'${event.title}'.`} target="_blank" rel="noopener noreferrer" className="cta-button">
                                Hubungi Host
                            </a>
                        </div>
                    )) : <p className="empty-state">Belum ada jadwal playdate. Yuk, buat yang pertama!</p>}
                </div>
            );
        }
        if (view === 'calendar') {
            return <CalendarView events={events} />;
        }
        if (view === 'form') {
            return (
                <>
                    <button className="back-button" onClick={() => setView('list')}>&larr; Kembali ke Jadwal</button>
                    <h2>Buat Jadwal Playdate Baru</h2>
                    <form className="schedule-form card" onSubmit={handleSaveEvent}>
                        <div className="form-group">
                            <label>Jenis Kegiatan / Judul</label>
                            <input type="text" name="title" placeholder="Contoh: Membuat Slime dan Playdough" required onChange={handleInputChange} />
                        </div>
                         <div className="form-group">
                            <label>Tanggal</label>
                            <input type="date" name="date" required onChange={handleInputChange} />
                        </div>
                         <div className="form-group">
                            <label>Kuota Anak</label>
                             <input type="number" name="quota" placeholder="5" required onChange={handleInputChange} />
                        </div>
                         <div className="form-group">
                            <label>Tempat</label>
                            <input type="text" name="location" placeholder="Contoh: Rumah Bunda Dinda" required onChange={handleInputChange}/>
                        </div>
                         <div className="form-group">
                            <label>Nama Host</label>
                            <input type="text" name="hostName" placeholder="Bunda Dinda" required onChange={handleInputChange}/>
                        </div>
                        <div className="form-group">
                            <label>Kontak WhatsApp Host</label>
                            <input type="tel" name="hostWhatsapp" placeholder="628123456xxxx" required onChange={handleInputChange} />
                        </div>
                        <button type="submit" className="cta-button-large">Simpan Jadwal</button>
                    </form>
                </>
            );
        }
        return null;
    };

    return (
        <div className="screen schedule-screen">
            <h2>Jadwal Playdate</h2>
            {view !== 'form' && (
                 <div className="sub-nav">
                    <button onClick={() => setView('list')} className={view === 'list' ? 'active' : ''}>Daftar Acara</button>
                    <button onClick={() => setView('calendar')} className={view === 'calendar' ? 'active' : ''}>Kalender</button>
                </div>
            )}
            {view !== 'form' && (
                 <button className="cta-button-large" onClick={() => setView('form')}>
                    + Buat Jadwal Baru
                </button>
            )}
            <div className="schedule-content">
                {renderContent()}
            </div>
        </div>
    );
}

const RecommendationsScreen = () => {
    const [selectedRegion, setSelectedRegion] = useState('All');

    const uniqueRegions = ['All', ...Array.from(new Set(recommendations.map(r => r.location)))];

    const filteredRecommendations = recommendations.filter(rec => {
        if (selectedRegion === 'All') {
            return true;
        }
        return rec.location === selectedRegion;
    });

    return (
        <div className="screen">
            <h2>Rekomendasi Area Playdate</h2>

            <div className="filter-container">
                <label htmlFor="region-filter">Pilih Wilayah:</label>
                <select 
                    id="region-filter" 
                    value={selectedRegion} 
                    onChange={e => setSelectedRegion(e.target.value)}
                >
                    {uniqueRegions.map(region => (
                        <option key={region} value={region}>{region}</option>
                    ))}
                </select>
            </div>

            <div className="list">
                {filteredRecommendations.length > 0 ? (
                    filteredRecommendations.map(rec => (
                        <div key={rec.id} className="card recommendation-card">
                            <div className="rec-info">
                                <h3>{rec.name}</h3>
                                <p className="rec-location">{rec.location}</p>
                                <p className="rec-description">{rec.description}</p>
                                <p className="price">{rec.price}</p>
                            </div>
                            <a href={rec.mapLink} target="_blank" rel="noopener noreferrer" className="map-link">
                                Peta
                            </a>
                        </div>
                    ))
                ) : (
                    <p className="empty-state">No recommendations found for this area.</p>
                )}
            </div>
        </div>
    );
};


const KnowledgeScreen = () => {
    const [openId, setOpenId] = useState<string | null>(knowledgeArticles[0].id);

    const toggleAccordion = (id: string) => {
        setOpenId(openId === id ? null : id);
    };

    return (
        <div className="screen">
            <h2>Panduan Orang Tua dan Guru</h2>
            <div className="accordion">
                {knowledgeArticles.map(article => (
                    <div key={article.id} className="accordion-item">
                        <button className="accordion-header" onClick={() => toggleAccordion(article.id)} aria-expanded={openId === article.id}>
                            {article.title}
                            <span className="accordion-icon">{openId === article.id ? '−' : '+'}</span>
                        </button>
                        {openId === article.id && (
                            <div className="accordion-content">
                                {article.content}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

const PlayIdeasScreen = () => {
    type Category = 'sensory' | 'science' | 'household' | 'tradisional';
    const [activeCategory, setActiveCategory] = useState<Category>('sensory');

    const renderContent = () => {
        if (activeCategory === 'sensory') {
            const categoryData = playIdeasData[activeCategory];
            return Object.values(categoryData).map((subCategory: any) => (
                <div key={subCategory.title}>
                    <h3 className="subcategory-title">{subCategory.title}</h3>
                    {subCategory.ideas.map((idea: any) => (
                         <div key={idea.id} className="card list-item">
                            <div className="idea-info">
                                <h4>{idea.name}</h4>
                                <p>{idea.description}</p>
                            </div>
                            <a href={idea.youtube} target="_blank" rel="noopener noreferrer" className="youtube-link">
                                Tonton Tutorial
                            </a>
                        </div>
                    ))}
                </div>
            ));
        } else {
            const categoryData = playIdeasData[activeCategory];
            return (
                 <div className="list">
                    {categoryData.ideas.map((idea: any) => (
                        <div key={idea.id} className="card list-item">
                            <div className="idea-info">
                                <h4>{idea.name}</h4>
                                <p>{idea.description}</p>
                            </div>
                            <a href={idea.youtube} target="_blank" rel="noopener noreferrer" className="youtube-link">
                                Tonton Tutorial
                            </a>
                        </div>
                    ))}
                </div>
            );
        }
    };

    return (
        <div className="screen">
            <h2>Ide Permainan</h2>
            <div className="sub-nav">
                <button onClick={() => setActiveCategory('sensory')} className={activeCategory === 'sensory' ? 'active' : ''}>Sensori</button>
                <button onClick={() => setActiveCategory('science')} className={activeCategory === 'science' ? 'active' : ''}>Sains</button>
                <button onClick={() => setActiveCategory('household')} className={activeCategory === 'household' ? 'active' : ''}>Kemandirian</button>
                <button onClick={() => setActiveCategory('tradisional')} className={activeCategory === 'tradisional' ? 'active' : ''}>Tradisional</button>
            </div>
            <p className="screen-subtitle">Temukan aktivitas seru untuk si kecil. Klik untuk melihat tutorialnya!</p>
            {renderContent()}
        </div>
    );
};


const EvaluationScreen = () => {
    type AssessmentType = 'initial' | 'mid' | 'final';
    const [activeAssessment, setActiveAssessment] = useState<AssessmentType>('initial');
    const [formState, setFormState] = useState<{[key: string]: string}>({
        childName: '',
        childAge: '',
    });
    const [report, setReport] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const generateReport = () => {
        const { childName, childAge } = formState;

        if (!childName || !childAge) {
            alert("Mohon isi nama dan usia anak terlebih dahulu.");
            return;
        }
        
        let reportText = `📄 Laporan Refleksi Hasil Playdate 📄\n`;
        reportText += `Nama Anak: ${childName}\n`;
        reportText += `Usia: ${childAge} tahun\n\n`;

        if(activeAssessment === 'initial') {
            reportText += `--- ASESMEN AWAL (PERTEMUAN PERTAMA) ---\n\n`;
            const questions = assessmentQuestions.initial.parts[0].questions;
            const answers = formState;

            const positive = questions.filter(q => answers[q.id] === 'Ya').map(q => q.text.toLowerCase().replace('anak ', ''));
            const neutral = questions.filter(q => answers[q.id] === 'Kadang').map(q => q.text.toLowerCase().replace('anak ', ''));
            const needsSupport = questions.filter(q => answers[q.id] === 'Belum Terlihat').map(q => q.text.toLowerCase().replace('anak ', ''));

            reportText += `1. Observasi Awal:\n`;
            if (positive.length > 0) reportText += `Pada observasi awal, ${childName} sudah menunjukkan kemampuan untuk ${positive.join(', ')}. Ini adalah fondasi yang sangat baik.\n`;
            if (neutral.length > 0) reportText += `Beberapa area yang mulai terlihat namun perlu dikuatkan adalah ${neutral.join(', ')}.\n`;
            if (needsSupport.length > 0) reportText += `Area yang dapat menjadi fokus dukungan pada sesi berikutnya meliputi ${needsSupport.join(', ')}.\n`;
            reportText += `\nRekomendasi: Lanjutkan stimulasi sosial dalam suasana yang aman dan menyenangkan. Beri contoh cara memulai interaksi dan validasi setiap usaha anak.`;

        } else if (activeAssessment === 'mid') {
            reportText += `--- EVALUasi TENGAH (SETELAH 3 SESI) ---\n\n`;
            reportText += `(Skala 1 = Belum Terlihat, 5 = Sangat Berkembang)\n\n`;
            
            assessmentQuestions.mid.parts.forEach(part => {
                reportText += `*${part.title}*\n`;
                part.questions.forEach(q => {
                    const score = formState[q.id] || 'N/A';
                    reportText += `- ${q.text}: ${score}\n`;
                });
                reportText += `\n`;
            });

            reportText += `Kesimpulan Sementara:\nBerdasarkan penilaian, ${childName} menunjukkan kemajuan yang baik, terutama dalam aspek... (contoh). Area yang masih memerlukan perhatian adalah... (contoh). Terus berikan dorongan dan kesempatan pada anak untuk berlatih.\n`;

        } else if (activeAssessment === 'final') {
             reportText += `--- EVALUASI AKHIR (SETELAH 5 SESI) ---\n\n`;
            const questions = assessmentQuestions.final.parts[0].questions;
            const answers = formState;

            const achieved = questions.filter(q => answers[q.id] === 'Ya').map(q => q.text.toLowerCase());
            const developing = questions.filter(q => answers[q.id] === 'Kadang').map(q => q.text.toLowerCase());
            
            reportText += `1. Aspek Sosial & Emosi:\nSelama lima kali kegiatan, ${childName} menunjukkan perkembangan signifikan. Kemampuan yang sudah konsisten terlihat antara lain: ${achieved.join(', ')}. Ini menunjukkan peningkatan kepercayaan diri dan pemahaman sosial yang baik.\n\n`;
            
            if (developing.length > 0) {
                 reportText += `2. Area yang Terus Berkembang:\nKemampuan yang masih dalam tahap pengembangan dan perlu terus dilatih adalah: ${developing.join(', ')}.\n\n`;
            }

            reportText += `3. Kesimpulan & Rekomendasi:\nSecara keseluruhan, ${childName} mendapatkan manfaat positif dari program playdate. Anak menjadi lebih berani, ekspresif, dan terampil secara sosial. Disarankan agar anak terus diberikan kesempatan bermain sosial secara rutin. Keterlibatan dalam community playdate akan sangat membantu menjaga momentum perkembangan ini.`;
        }

        setReport(reportText);
    };

    const renderFormContent = () => {
        const currentAssessment = assessmentQuestions[activeAssessment];
        
        return (
            <div className="card evaluation-form">
                <div className="form-group">
                    <label htmlFor="childName">Nama Anak</label>
                    <input
                        type="text"
                        id="childName"
                        name="childName"
                        value={formState.childName}
                        onChange={handleChange}
                        placeholder="Masukkan nama anak"
                    />
                </div>
                 <div className="form-group">
                    <label htmlFor="childAge">Usia Anak (Tahun)</label>
                    <input
                        type="number"
                        id="childAge"
                        name="childAge"
                        value={formState.childAge}
                        onChange={handleChange}
                        placeholder="Masukkan usia anak"
                    />
                </div>

                {currentAssessment.parts.map(part => (
                    <div key={part.title}>
                        <h3 className="subcategory-title">{part.title}</h3>
                        {part.questions.map((q, index) => (
                            <div key={q.id} className="question-group">
                                <p>{index + 1}. {q.text}</p>
                                <div className="radio-group">
                                    {part.options.map(opt => (
                                        <label key={opt}><input type="radio" name={q.id} value={opt} onChange={handleChange} checked={formState[q.id] === opt} /> {opt}</label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
                 <button className="cta-button-large" onClick={generateReport}>
                    Buat Laporan
                </button>
            </div>
        )
    };

    return (
        <div className="screen evaluation-screen">
            <h2>Evaluasi Playdate</h2>
            <p className="screen-subtitle">Pilih jenis evaluasi, isi checklist, dan dapatkan laporan perkembangan anak.</p>
            
            <div className="sub-nav">
                <button onClick={() => setActiveAssessment('initial')} className={activeAssessment === 'initial' ? 'active' : ''}>Asesmen Awal (1x)</button>
                <button onClick={() => setActiveAssessment('mid')} className={activeAssessment === 'mid' ? 'active' : ''}>Evaluasi Tengah (3x)</button>
                <button onClick={() => setActiveAssessment('final')} className={activeAssessment === 'final' ? 'active' : ''}>Evaluasi Akhir (5x)</button>
            </div>

            {renderFormContent()}
            
            {report && (
                <div className="card report-card">
                    <h3>Hasil Laporan Naratif</h3>
                    <pre>{report}</pre>
                </div>
            )}
        </div>
    );
};


// --- NAVIGATION ---
interface TabBarProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
}

const TabBar: React.FC<TabBarProps> = ({ activeTab, setActiveTab }) => {
    const navItems: { id: Tab, label: string, icon: React.ReactElement }[] = [
        { id: 'home', label: 'Home', icon: <IconHome /> },
        { id: 'schedule', label: 'Jadwal', icon: <IconCalendar /> },
        { id: 'district', label: 'Cari', icon: <IconUserGroup /> },
        { id: 'recommendations', label: 'Rekomendasi', icon: <IconMapPin /> },
        { id: 'ideas', label: 'Ide Permainan', icon: <IconBulb /> },
        { id: 'knowledge', label: 'Panduan', icon: <IconBook /> },
        { id: 'evaluation', label: 'Evaluasi', icon: <IconClipboard /> },
        { id: 'konsultasi', label: 'Konsultasi', icon: <IconKonsultasi /> },
        { id: 'profile', label: 'Profil', icon: <IconUser /> },
    ];

    return (
        <nav className="tab-bar">
            {navItems.map(item => (
                <button
                    key={item.id}
                    className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                    aria-label={item.label}
                    data-tab-id={item.id}
                >
                    {item.icon}
                    <span>{item.label}</span>
                </button>
            ))}
        </nav>
    );
};

// --- ICONS (SVG components) ---
const IconHome = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>);
const IconSound = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>);
const IconUser = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5.52 19c.64-2.2 1.84-3 3.22-3h6.52c1.38 0 2.58.8 3.22 3"/><circle cx="12" cy="10" r="3"/><circle cx="12" cy="12" r="10"/></svg>);
const IconUserGroup = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 19a4 4 0 0 0-8 0"/><circle cx="10" cy="11" r="3"/><path d="M20 19a4 4 0 0 0-8 0"/><circle cx="16" cy="11" r="3"/></svg>);
const IconMapPin = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle><path d="M10.5 11.5s.5 1 1.5 1 1.5-1 1.5-1"/></svg>);
const IconBook = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>);
const IconBulb = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4"/><path d="m12 18 3.5-6H8.5L12 18z"/><path d="M12 22V12h-4a8 8 0 0 1 0-8h8a8 8 0 0 1 0 8h-4v10z"/></svg>);
const IconClipboard = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>);
const IconCalendar = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>);
const IconKonsultasi = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>);
const IconKidsPlaying = () => (<svg className="mode-selector-icon" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22.5 55.8C22.5 51.2 26.6 47 31.8 47h7.4c5.2 0 9.3 4.2 9.3 8.8v0h-26v0Z" fill="#FFA726"/><circle cx="35.5" cy="36" r="8" fill="#FFA726"/><path d="M62.5 55.8c0-5.2 4.2-9.3 9.3-9.3h7.4c5.2 0 9.3 4.2 9.3 9.3v0H62.5v0Z" fill="#42A5F5"/><circle cx="75.5" cy="36" r="8" fill="#42A5F5"/><path d="M46 55.2c-1-3.4-4-6-7.5-6s-6.5 2.5-7.5 6h15Z" fill="#F48FB1"/><path d="M29 55.2c-1-3.4-4-6-7.5-6s-6.5 2.5-7.5 6h15Z" fill="#81C784"/><path d="m50 49-4.8 4.5 1.8-6-4.8-4.5h6l1.8-6 1.8 6h6L53 47.5l1.8 6L50 49Z" fill="#FFD60A"/></svg>);
const IconParty = () => (<svg className="mode-selector-icon" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M58 70 42 50l11-5 5 20Z" fill="#81C784"/><path d="m42 50 20-3-2-12-18-5-2 20Z" fill="#66BB6A"/><path d="m31.7 15.6 4.3 4.3M28 28l-4.3-4.3m21.8-3.8 4.2 4.2M41.5 19.8l-4.2-4.2" stroke="#FFD60A" stroke-width="4" stroke-linecap="round"/><path d="m68.3 15.6-4.3 4.3M72 28l4.3-4.3m-21.8-3.8-4.2 4.2m8.4-8.4 4.2-4.2" stroke="#42A5F5" stroke-width="4" stroke-linecap="round"/><path d="m30 40-5.7-2.2a2 2 0 0 1-1-3.3l4.3-4.3a2 2 0 0 0 0-2.8l-4.2-4.2a2 2 0 0 1 1-3.3L30 18m40 22 5.7-2.2a2 2 0 0 0 1-3.3l-4.3-4.3a2 2 0 0 1 0-2.8l4.2-4.2a2 2 0 0 0-1-3.3L70 18" stroke="#EF5350" stroke-width="4" stroke-linecap="round"/><path d="M42 50a14 14 0 0 1 1-5.5 13.9 13.9 0 0 1 21-3.5l1-1.7c-2-2-4.3-3.6-6.8-4.8m-11.8 9-2.8 5.5" stroke="#0D2C54" stroke-width="2.5" stroke-linecap="round"/></svg>);

const IllustrationKite = () => (<svg className="illustration kite" viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M50 0L100 50L50 100L0 50L50 0Z" fillOpacity="0.8"/><path d="M50 0L55 50L100 50L50 0Z" fill="white" fillOpacity="0.2"/><path d="M50 100L45 50L0 50L50 100Z" fill="white" fillOpacity="0.2"/><path d="M52 48L90 90L95 85L57 43Z" fill="#FFF" fillOpacity="0.5"/><path d="M48 52L10 10L5 15L43 57Z" fill="#FFF" fillOpacity="0.5"/></svg>);
const IllustrationBlocks = () => (<svg className="illustration blocks" viewBox="0 0 100 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="50" width="40" height="40" rx="5" fillOpacity="0.8"/><rect x="50" y="10" width="40" height="40" rx="5" fillOpacity="0.8"/><rect x="50" y="50" width="40" height="40" rx="5" fill="white" fillOpacity="0.3"/></svg>);
const AnimatedKidsIllustration = () => (
    <svg className="animated-illustration" viewBox="0 0 300 150" xmlns="http://www.w3.org/2000/svg">
        <g className="child" style={{ animationDelay: '0s' }}>
            <circle cx="70" cy="60" r="15" fill="#FFA726"/>
            <rect x="55" y="75" width="30" height="40" rx="10" fill="#FFA726"/>
        </g>
        <g className="child" style={{ animationDelay: '0.3s' }}>
            <circle cx="150" cy="50" r="15" fill="#42A5F5"/>
            <rect x="135" y="65" width="30" height="50" rx="10" fill="#42A5F5"/>
        </g>
        <g className="child" style={{ animationDelay: '0.6s' }}>
            <circle cx="230" cy="60" r="15" fill="#66BB6A"/>
            <rect x="215" y="75" width="30" height="40" rx="10" fill="#66BB6A"/>
        </g>
        <path d="M0 115 H300" stroke="#FFD60A" strokeWidth="5" strokeDasharray="10 5"/>
    </svg>
);


const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);