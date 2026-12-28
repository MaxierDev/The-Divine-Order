(() => {
    const pages = [
        // [title, path, keywords]
        ['Home', 'index.html', 'faith power'], 
        ['Characters', 'characters.html'],
        ['Nations', 'nations.html'], 
        ['Inspiration', 'inspiration.html', ''], 
        ['Contact', 'Contact/contact.html', 'email phone '], 
        ['The Continuum Archives', 'The-Continuum-Archives/The_Continuum.html'], 
        ['Quote Generator', 'Quote-Generator/quote.html'], 
        ['Password Generator', 'The-Continuum-Archives/password_generator.html'],
        ['Actual Password Generator', 'The-Continuum-Archives/actual_password_generator.html'],

        ['Alel', 'Gods/Alel.html', ['aeloria', 'supreme patriarch', 'divine council']], 
        ['Aman', 'Gods/Aman.html', ['amania', 'amani unification', "aman's genocide", 'black gem', 'black gem of sovereignty', 'tablet of decree', 'ultimate goal']], 
        ['Amara', 'Gods/Amara.html'], 
        ['Asgear', 'Gods/Asgear.html', ['infinite Lattice', 'omniscience lattice', 'omniscient lattice', 'God beyond the order', 'final heretic', 'the final heretic', 'ultimate manipulator', 'equation of everything', 'theory of everything', 'crucifixion arc', 'gambling arc', 'architect of the continuum', 'ultimate gambler', 'ultimate representation of intelligence', 'ultimate optimiser', 'human arc']], 
        ['Bodhi', 'Gods/Bodhi.html'], 
        ['Bodhira', 'Gods/Bodhira.html'], 
        ['Dhariya', 'Gods/Dhariya.html'], 
        ['Dharman', 'Gods/Dharman.html'], 
        ['Krista', 'Gods/Krista.html', ['weya', 'first cross', "weya's first reformation", 'first reformation', "krista's second reformations", 'second reformation', 'reformation', 'two genocides', 'storm god']], 
        ['Kristella', 'Gods/Kristella.html'], 
        
        ['Amania', 'Nations/Amania.html'], 
        ['Bodiya', 'Nations/Bodiya.html'], 
        ['Darya', 'Nations/Darya.html'], 
        ['Kristiania', 'Nations/Kristiania.html']
    ];
    
    const root = new URL('.', document.currentScript.src); //URL to directory where JS file is 
    const menu = document.querySelector('.elements'); 
    if (!menu) return; 

    const item = document.createElement('li'); 
    item.className = 'search'; 

    const input = document.createElement('input'); 
    input.type = 'search'; 
    input.placeholder = 'Search'; 
    input.setAttribute('aria-label', 'Search pages'); 
    input.autocomplete = 'off'; 

    const results = document.createElement('ul'); 
    results.className = 'search-results'; 
    results.hidden = true; 

    item.append(input, results); 
    menu.append(item); 

    function search() {
        const query = input.value.trim().toLowerCase(); 
        results.replaceChildren(); //Clear 
        results.hidden = query === ''; 
        if (!query) return; 

        const matches = pages
            .filter(([title, , words='']) => {
                const titleMatch = title.toLowerCase().includes(query);  //Keep title matches
                const keywordMatch = Array.isArray(words)
                    ? words.some(w => w.toLowerCase().includes(query))
                    : words.toLowerCase().includes(query); 
                return titleMatch || keywordMatch; 
            })
            
            
            .sort((a, b) => Number(b[0].toLowerCase().startsWith(query)) - Number(a[0].toLowerCase().startsWith(query))) // Put pages with query in front
            .slice(0, 8);

        for (const [title, path] of matches) { 
            const li = document.createElement('li'); //create list and link for each valid one
            const link = document.createElement('a'); 
            link.href = new URL(path, root).href; //puts them together or replaces
            link.textContent = title; 
            li.append(link); 
            results.append(li); 
        }

        if (!matches.length) {
            const li = document.createElement('li'); 
            li.textContent = 'No pages found'; 
            results.append(li); 
        }
    }

    input.addEventListener('input', search); 
    input.addEventListener('focus', search); 

    item.addEventListener('keydown', e => {
        const links = [...results.querySelectorAll('a')]; 
        let index = links.findIndex(a => a.classList.contains('active')); 
        if ((e.key === 'ArrowDown'||e.key === 'ArrowUp') && links.length) {
            e.preventDefault(); 
            const step = e.key === 'ArrowDown' ? 1 : -1; 
            index = index < 0 && step < 0 ? links.length - 1 : (index + step + links.length) % links.length; 
            links.forEach((a, i) => a.classList.toggle('active', i === index)); 
        }

        if (e.key === 'Enter' && e.target === input) {
            (links[index]||links[0])?.click(); 
        }
        if (e.key === 'Escape') results.hidden = true; 
    }); 

    document.addEventListener('click', e => {
        if (!item.contains(e.target)) results.hidden = true; 
    });
})(); 
