# If not running interactively, don't do anything
[[ $- != *i* ]] && return

# ignore duplicate entries
export HISTCONTROL=ignoreboth:erasedups

# append to the history file, don't overwrite it
shopt -s histappend

# for setting history length see HISTSIZE and HISTFILESIZE in bash(1)
HISTSIZE=1000
HISTFILESIZE=2000

# check the window size after each command and, if necessary,
# update the values of LINES and COLUMNS
shopt -s checkwinsize

# make less more friendly for non-text input files, see lesspipe(1)
[ -x /usr/bin/lesspipe ] && eval "$(SHELL=/bin/sh lesspipe)"

# convenience aliases
alias cls='clear'
alias ls='lsd'
alias lh='ls -d .[!.]* 2> /dev/null'
alias lb='ls -d *~ .[!.]*~ 2> /dev/null'
alias ll='ls -lh'
alias lr='ll -R'
alias less='less -R'

# safety aliases
alias cp='cp -iv'
alias mv='mv -iv'
alias rm='rm -Iv'
alias ln='ln -iv'
alias vi='nvim'
alias view='vi -M'

# colorful grep
alias grep='grep --color=auto'
alias egrep='egrep --color=auto'
alias fgrep='fgrep --color=auto'

# colorful diff
alias diff='diff --color=auto'

# default options for gdb
alias gdb='gdb -q --tui'

# prepare the environment
export EDITOR=/usr/bin/nvim
export VISUAL=/usr/bin/nvim
export PAGER=/usr/bin/less

# nice-looking prompt
mark='$(command -v polyphemusd >/dev/null && polyphemusd prompt 2>/dev/null || printf "🐧")'
if [ $USER == "root" ]; then
    user='\[\033[1;38;2;255;59;59m\]'
else
    user='\[\033[1;38;2;0;255;65m\]'
fi
export PS1="$mark [$user\u \[\033[0;38;2;21;154;56m\]{\j} \[\033[1;38;2;125;255;160m\]\W\[\033[0m\]]\$ "
unset mark user

# matches: black on bright green; file names, line numbers, separators in dim greens
export GREP_COLORS='ms=1;38;2;0;0;0;48;2;0;255;65:mc=1;38;2;0;0;0;48;2;0;255;65:fn=38;2;125;255;160:ln=38;2;21;154;56:bn=38;2;21;154;56:se=38;2;11;107;38'
export BAT_THEME=Matrix
eval "$(dircolors -b)"
LS_COLORS+=':di=1;38;2;125;255;160:ex=1;38;2;0;255;65:ln=38;2;86;212;221'

# fix git's gpg signing problem
export GPG_TTY=$(tty)

# enable multi-threaded compilation
alias make='make -j8'

# renderdoc stuff
export ENABLE_VULKAN_RENDERDOC_CAPTURE=0
export RENDERDOC_HOOK_EGL=0

# add pico sdk to a separate path
export PICO_SDK_PATH=/usr/share/pico-sdk

# disable accidental writes
set -o noclobber

# make man pages beautiful
export MANPAGER="sh -c 'sed -u -e \"s/\\x1B\[[0-9;]*m//g; s/\\x1B\]8;;[^\\x1B]*\\x1B.//g; s/.\\x08//g\" | bat -p -lman'"

# make --help beautiful
alias bathelp='bat --plain --language=help'
help() {
    "$@" --help 2>&1 | bathelp
}

# enable unified memory for llama.cpp
export GGML_CUDA_ENABLE_UNIFIED_MEMORY=1

# increase the size of tracy's UI
export TRACY_DPI_SCALE=1.25

# force firefox to use the wayland backend
export MOZ_WAYLAND=1

# GCC stuff
export ASAN_OPTIONS=use_sigaltstack=0

# suppress dbus warnings
export LSAN_OPTIONS=suppressions=lsan.supp

# source /opt/esp-idf/export.sh
