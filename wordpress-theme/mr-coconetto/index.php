<?php if (!defined('ABSPATH')) { exit; } $mc_meta = mc_page_meta(); ?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#2e7d32" />
    <meta name="description" content="<?php echo esc_attr($mc_meta['description']); ?>" />
    <meta name="keywords" content="Personalized Coconut, Customized Coconut, Personalized Coconut for Weddings, Wedding Coconut, Coconut Bar for Events, Customized Coconut for Corporate Events, Personalized Coconut India, Customized Coconut Delhi" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="<?php echo esc_attr($mc_meta['og_title']); ?>" />
    <meta property="og:description" content="<?php echo esc_attr($mc_meta['og_description']); ?>" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta property="og:image" content="<?php echo esc_url($mc_meta['image']); ?>" />
    <?php if (!has_site_icon()) : ?><link rel="icon" href="<?php echo esc_url(MC_BUILD_URL . '/images/brand/mr-coconetto-logo.png'); ?>" /><?php endif; ?>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <?php wp_head(); ?>
</head>
<body>
    <noscript>You need to enable JavaScript to view this website.</noscript>
    <div id="root"></div>
    <?php wp_footer(); ?>
</body>
</html>
