module.exports = function(config) {
  config.addPassthroughCopy({public: '.'});
  const assets = {
    'node_modules/gsap/dist/gsap.min.js': 'assets/vendor/gsap.min.js',
    'node_modules/gsap/dist/ScrollTrigger.min.js': 'assets/vendor/ScrollTrigger.min.js',
    'node_modules/lenis/dist/lenis.min.js': 'assets/vendor/lenis.min.js',
    'node_modules/lenis/dist/lenis.css': 'assets/vendor/lenis.css',
    'node_modules/lenis/LICENSE': 'assets/vendor/lenis-LICENSE.txt'
  };
  config.addPassthroughCopy(assets);
  return {dir:{input:'src',output:'_site'},templateFormats:['11ty.js']};
};
