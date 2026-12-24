<?php
/**
 * Mr. Coconetto theme bootstrap.
 *
 * The public website is a React app (in /build). Everything it shows — words, pictures,
 * colours, lists, blog posts — is stored in WordPress and edited from the WordPress login:
 *   - Live editor: open the website while logged in and press "Edit this website".
 *   - Admin panel: wp-admin → Mr. Coconetto (or /admin on the website).
 */

if (!defined('ABSPATH')) { exit; }

define('MC_VERSION', wp_get_theme(get_template())->get('Version') ?: '2.0.0');
define('MC_THEME_DIR', get_template_directory());
define('MC_BUILD_DIR', MC_THEME_DIR . '/build');
define('MC_BUILD_URL', get_template_directory_uri() . '/build');

require_once MC_THEME_DIR . '/inc/content.php';
require_once MC_THEME_DIR . '/inc/blog.php';
require_once MC_THEME_DIR . '/inc/inbox.php';
require_once MC_THEME_DIR . '/inc/rest.php';
require_once MC_THEME_DIR . '/inc/admin.php';
require_once MC_THEME_DIR . '/inc/updater.php';

/** Capability needed to edit the website (Administrators and Editors). */
function mc_cap() {
    return apply_filters('mc_edit_capability', 'edit_others_pages');
}

function mc_can_edit() {
    return is_user_logged_in() && current_user_can(mc_cap());
}

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('editor-styles');
    // The website has its own floating editor, so the black WordPress bar is hidden on the site.
    show_admin_bar(false);
});

// First activation: pretty links (/blog, /customize, /admin need them) + sample blog posts.
add_action('after_switch_theme', function () {
    if (!get_option('permalink_structure')) {
        update_option('permalink_structure', '/%postname%/');
    }
    mc_seed_blog_posts();
    flush_rewrite_rules();
});

// Read the CRA asset manifest to find the hashed JS/CSS bundles.
function mc_entrypoints() {
    $manifest = MC_BUILD_DIR . '/asset-manifest.json';
    if (!file_exists($manifest)) { return array(); }
    $data = json_decode(file_get_contents($manifest), true);
    return isset($data['entrypoints']) ? $data['entrypoints'] : array();
}

add_action('wp_enqueue_scripts', function () {
    wp_dequeue_style('wp-block-library');
    wp_dequeue_style('global-styles');
    wp_dequeue_style('classic-theme-styles');
    foreach (mc_entrypoints() as $i => $file) {
        $url = MC_BUILD_URL . '/' . $file;
        if (substr($file, -4) === '.css') {
            wp_enqueue_style('mc-app-' . $i, $url, array(), null);
        } elseif (substr($file, -3) === '.js') {
            wp_enqueue_script('mc-app-' . $i, $url, array(), null, true);
        }
    }
}, 100);

// No emoji script / oEmbed noise on the React page. WordPress' own canonical, shortlink and
// prev/next tags describe WordPress URLs, not the app's pages (/cities/delhi, /blog/…), so they go too.
remove_action('wp_head', 'print_emoji_detection_script', 7);
remove_action('wp_print_styles', 'print_emoji_styles');
remove_action('wp_head', 'rel_canonical');
remove_action('wp_head', 'wp_shortlink_wp_head', 10);
remove_action('wp_head', 'adjacent_posts_rel_link_wp_head', 10);
remove_action('wp_head', 'wp_oembed_add_discovery_links');
remove_action('template_redirect', 'wp_shortlink_header', 11);

/** Everything the React app needs at start-up, printed into the page (no extra request). */
function mc_frontend_config() {
    $user = wp_get_current_user();
    $can  = mc_can_edit();
    $cfg  = array(
        'api'     => untrailingslashit(rest_url('mc/v1')),
        'home'    => untrailingslashit(home_url('/')),
        'content' => mc_get_content(),
        'canEdit' => $can,
        'version' => MC_VERSION,
    );
    if ($can) {
        $cfg['nonce']      = wp_create_nonce('wp_rest');
        $cfg['user']       = array('name' => $user->display_name, 'email' => $user->user_email);
        $cfg['wpAdmin']    = admin_url('admin.php?page=mc-home');
        $cfg['dashboard']  = admin_url();
        $cfg['newPostUrl'] = admin_url('post-new.php');
        $cfg['ordersUrl']  = admin_url('edit.php?post_type=mc_order');
        $cfg['enquiriesUrl'] = admin_url('edit.php?post_type=mc_enquiry');
        $cfg['logoutUrl']  = wp_logout_url(home_url('/'));
        $cfg['canUpload']  = current_user_can('upload_files');
    }
    $cfg['loginUrl'] = wp_login_url(home_url('/admin'));
    return $cfg;
}

add_action('wp_head', function () {
    $json = wp_json_encode(mc_frontend_config(), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    echo "<script>window.MC_CONFIG={$json};</script>\n";
}, 1);

// Pages shown to a logged-in editor must never be cached (they carry the editor key).
add_action('send_headers', function () {
    if (!is_admin() && mc_can_edit()) { nocache_headers(); }
});

// The app has its own /admin panel; stop WordPress redirecting /admin to /wp-admin.
remove_action('template_redirect', 'wp_redirect_admin_locations', 1000);

// Blog posts live at /blog/<slug> in the app.
add_action('template_redirect', function () {
    if (is_singular('post') && !is_preview()) {
        $post = get_queried_object();
        if ($post && $post->post_status === 'publish') {
            wp_safe_redirect(home_url('/blog/' . $post->post_name), 301);
            exit;
        }
    }
});

// Let the React router handle unknown URLs instead of a WordPress 404.
add_filter('pre_handle_404', function ($handled) {
    return is_admin() ? $handled : true;
});
// The app's own URLs (/cities/delhi …) are not WordPress URLs, so WordPress must not "correct" them.
remove_action('template_redirect', 'redirect_canonical');

// Serve the app's root-relative media (/images/..., /videos/...) from the theme build.
add_action('init', function () {
    if (empty($_SERVER['REQUEST_URI'])) { return; }
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $home = parse_url(home_url('/'), PHP_URL_PATH);
    if ($home && $home !== '/' && strpos($path, $home) === 0) { $path = '/' . substr($path, strlen($home)); }
    if (!preg_match('#^/(images|videos)/[A-Za-z0-9_\-./]+$#', $path) || strpos($path, '..') !== false) { return; }
    $file = MC_BUILD_DIR . $path;
    if (!is_file($file)) { return; }
    $types = array('jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp', 'gif' => 'image/gif', 'svg' => 'image/svg+xml', 'mp4' => 'video/mp4', 'webm' => 'video/webm');
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    header('Content-Type: ' . (isset($types[$ext]) ? $types[$ext] : 'application/octet-stream'));
    header('Content-Length: ' . filesize($file));
    header('Cache-Control: public, max-age=2592000');
    readfile($file);
    exit;
}, 1);

// ---------------------------------------------------------------------------------------------
// Title, description and share picture of the page being opened.
// The pages are drawn by the app in the browser, but WhatsApp, Facebook and search engines read
// these from the first HTML they get — so the Banta Bro page and every product page get their own.
// ---------------------------------------------------------------------------------------------

/** The app's own pages, as the theme build wrote them into data/pages.json (see scripts/page-meta.mjs). */
function mc_app_pages() {
    static $pages = null;
    if ($pages === null) {
        $file = MC_THEME_DIR . '/data/pages.json';
        $pages = is_readable($file) ? json_decode((string) file_get_contents($file), true) : null;
        if (!is_array($pages)) { $pages = array(); }
    }
    return $pages;
}

/** "Hip Flask" → "hip-flask" (the same rule the app uses for a product's address). */
function mc_slugify($s) {
    return trim((string) preg_replace('/[^a-z0-9]+/', '-', strtolower(trim((string) $s))), '-');
}

/** Address of the page being opened: no site folder, no slash at the end, small letters ("/products/hip-flask"). */
function mc_request_path() {
    $path = isset($_SERVER['REQUEST_URI']) ? (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) : '/';
    $home = (string) parse_url(home_url('/'), PHP_URL_PATH);
    if ($home !== '' && $home !== '/' && strpos($path, $home) === 0) { $path = substr($path, strlen($home)); }
    return strtolower('/' . trim($path, '/'));
}

/** A picture address from the website content as a full link ('' when it cannot be used). */
function mc_absolute_url($src) {
    $src = trim((string) $src);
    if ($src === '') { return ''; }
    if (preg_match('#^https?://#i', $src)) { return $src; }
    if (preg_match('#^/(images|videos)/#', $src)) { return MC_BUILD_URL . $src; }
    return $src[0] === '/' ? home_url($src) : '';
}

function mc_page_meta() {
    static $meta = null;
    if ($meta !== null) { return $meta; }
    $meta = array(
        'title'          => 'Mr. Coconetto | Personalized Coconuts for Weddings, Events & Celebrations',
        'description'    => 'Mr. Coconetto – Simply Original. Personalized coconuts for weddings, events & celebrations. Customized coconut engraving with names, hashtags & logos. Fresh, A+ grade, pan-India delivery.',
        'og_title'       => 'Mr. Coconetto – Personalized Coconuts for Weddings & Events',
        'og_description' => 'Fresh. Personalized. Unforgettable. Customized coconuts for weddings, haldi, mehndi, corporate events & celebrations across India.',
        'image'          => MC_BUILD_URL . '/images/brand/mr-coconetto-logo.png',
        'own'            => false, // true on a page that has a title of its own (Banta Bro, products)
    );
    $path    = mc_request_path();
    $pages   = mc_app_pages();
    $content = mc_get_content();
    $data    = (array) $content['data'];
    $swapped = (array) $content['images']; // pictures changed in the editor: original address → new address
    $short   = function ($text) {
        $text = trim((string) preg_replace('/\s+/', ' ', wp_strip_all_tags((string) $text)));
        return function_exists('mb_strimwidth') ? mb_strimwidth($text, 0, 300, '…') : substr($text, 0, 300);
    };
    $picture = function ($src) use ($swapped) {
        $src = (string) $src;
        if ($src !== '' && isset($swapped[$src]) && is_string($swapped[$src])) { $src = $swapped[$src]; }
        return mc_absolute_url($src);
    };

    if ($path === '/banta-bro' || $path === '/bantabro') {
        $built = isset($pages['banta']) && is_array($pages['banta']) ? $pages['banta'] : array();
        $saved = isset($data['BANTA']) && is_array($data['BANTA']) ? $data['BANTA'] : array();
        $name  = !empty($built['title']) ? (string) $built['title'] : 'Banta Bro — Luxury Retro Goli Soda Bar';
        $about = $short(!empty($saved['about']) && is_string($saved['about']) ? $saved['about'] : (isset($built['description']) ? $built['description'] : ''));
        $meta['title']    = $name . ' | Mr. Coconetto';
        $meta['og_title'] = $name . ' | Mr. Coconetto';
        $meta['own']      = true;
        if ($about !== '') { $meta['description'] = $about; $meta['og_description'] = $about; }
        $img = $picture(isset($built['image']) ? $built['image'] : '');
        if ($img !== '') { $meta['image'] = $img; }
    } elseif ($path === '/products') {
        $meta['title']    = 'Products | Mr. Coconetto';
        $meta['og_title'] = 'Products | Mr. Coconetto';
        $meta['own']      = true;
    } elseif (preg_match('#^/products/([a-z0-9-]+)$#', $path, $m)) {
        $built = isset($pages['products']) && is_array($pages['products']) ? $pages['products'] : array();
        $list  = isset($data['PRODUCTS']) && is_array($data['PRODUCTS']) ? $data['PRODUCTS'] : $built;
        $found = null;
        foreach ($list as $p) {
            if (is_array($p) && isset($p['name']) && is_string($p['name']) && mc_slugify($p['name']) === $m[1]) { $found = $p; break; }
        }
        if (!$found) {
            foreach ($list as $p) {
                if (is_array($p) && isset($p['slug'], $p['name']) && is_string($p['name']) && $p['slug'] === $m[1]) { $found = $p; break; }
            }
        }
        if ($found && trim($found['name']) !== '') {
            // Anything this product does not have saved comes from the built-in product with the same id.
            $twin = array();
            foreach ($built as $b) {
                if (is_array($b) && isset($b['slug'], $found['slug']) && $b['slug'] === $found['slug']) { $twin = $b; break; }
            }
            $name = trim($found['name']);
            $desc = $short(!empty($found['description']) && is_string($found['description']) ? $found['description'] : (isset($twin['description']) ? $twin['description'] : ''));
            $meta['title']    = $name . ' | Mr. Coconetto';
            $meta['og_title'] = $name . ' | Mr. Coconetto';
            $meta['own']      = true;
            if ($desc !== '') { $meta['description'] = $desc; $meta['og_description'] = $desc; }
            $img = $picture(!empty($found['image']) && is_string($found['image']) ? $found['image'] : (isset($twin['image']) ? $twin['image'] : ''));
            if ($img !== '') { $meta['image'] = $img; }
        }
    }
    return $meta;
}

add_filter('document_title_parts', function ($parts) {
    $meta = mc_page_meta();
    $parts['title'] = $meta['title'];
    unset($parts['site'], $parts['tagline']);
    return $parts;
});
// The Banta Bro and product pages exist only in the app, so an SEO plugin has nothing to go on there:
// on those pages (and only those) the page's own title is used whatever else filters the title.
add_filter('pre_get_document_title', function ($title) {
    $meta = mc_page_meta();
    return $meta['own'] ? $meta['title'] : $title;
}, PHP_INT_MAX);

// Tell WordPress' own "View post" buttons where the post really lives.
add_filter('post_link', function ($url, $post) {
    if ($post->post_type === 'post' && $post->post_status === 'publish' && $post->post_name) {
        return home_url('/blog/' . $post->post_name);
    }
    return $url;
}, 10, 2);
